-- Febonic operations workflow schema.
-- Additive migration: preserves the existing dashboard tables and legacy
-- status columns while introducing the canonical order lifecycle.

create extension if not exists pgcrypto;

create or replace function public.febonic_set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- Staff identities are linked to Supabase Auth. Passwords must never be
-- stored in this application database.
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  name text not null,
  email text not null unique,
  phone text,
  role text not null default 'OWNER',
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint users_role_check check (role in ('OWNER', 'PRODUCTION', 'DELIVERY_COORDINATOR'))
);

-- Lead capture and conversion.
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  lead_code text not null unique default ('LEAD-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))),
  name text not null,
  phone text,
  email text,
  company_name text,
  description text,
  source text,
  status text not null default 'NEW',
  assigned_to uuid references public.users(id) on delete set null,
  converted_customer_id text,
  converted_order_id text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint leads_status_check check (status in ('NEW', 'CONTACTED', 'CONVERTED', 'LOST'))
);

create index if not exists leads_status_created_idx on public.leads (status, created_at desc);
create index if not exists leads_contact_idx on public.leads (email, phone);

-- Extend existing customer rows without replacing the dashboard's legacy
-- customer_id/customer_name fields.
alter table public.customers
  add column if not exists customer_code text,
  add column if not exists company_name text,
  add column if not exists gstin text,
  add column if not exists billing_address text,
  add column if not exists delivery_address text,
  add column if not exists customer_type text default 'individual',
  add column if not exists updated_at timestamptz default timezone('utc', now());

update public.customers
set customer_code = coalesce(customer_code, customer_id)
where customer_code is null;

create unique index if not exists customers_customer_code_unique
  on public.customers (customer_code)
  where customer_code is not null;

alter table public.customers
  drop constraint if exists customers_customer_type_check;
alter table public.customers
  add constraint customers_customer_type_check
  check (customer_type in ('individual', 'corporate'));

-- Canonical order fields. order_status remains available for the current UI.
alter table public.orders
  add column if not exists order_code text,
  add column if not exists lead_id uuid references public.leads(id) on delete set null,
  add column if not exists order_date date default current_date,
  add column if not exists expected_delivery_date date,
  add column if not exists lifecycle_status text default 'DRAFT',
  add column if not exists payment_reference text,
  add column if not exists payment_method text,
  add column if not exists payment_status text default 'PENDING',
  add column if not exists invoice_id text,
  add column if not exists invoice_status text default 'NOT_CREATED',
  add column if not exists total_amount numeric(12, 2),
  add column if not exists created_by uuid references public.users(id) on delete set null,
  add column if not exists updated_by uuid references public.users(id) on delete set null,
  add column if not exists updated_at timestamptz default timezone('utc', now());

update public.orders
set order_code = coalesce(order_code, order_id),
    lifecycle_status = coalesce(lifecycle_status,
      case order_status
        when 'Pending' then 'AWAITING_PAYMENT'
        when 'In Production' then 'IN_PRODUCTION'
        when 'Ready for Delivery' then 'READY_FOR_DELIVERY'
        when 'Shipped' then 'DISPATCHED'
        when 'Delivered' then 'DELIVERED'
        when 'Cancelled' then 'CANCELLED'
        else 'DRAFT'
      end),
    expected_delivery_date = coalesce(expected_delivery_date, expected_delivery::date)
where order_code is null or lifecycle_status is null;

create unique index if not exists orders_order_code_unique
  on public.orders (order_code)
  where order_code is not null;
create index if not exists orders_lifecycle_status_idx on public.orders (lifecycle_status);
create index if not exists orders_expected_delivery_idx on public.orders (expected_delivery_date);

alter table public.orders
  drop constraint if exists orders_lifecycle_status_check;
alter table public.orders
  add constraint orders_lifecycle_status_check
  check (lifecycle_status in ('DRAFT', 'AWAITING_PAYMENT', 'PAYMENT_CONFIRMED', 'IN_PRODUCTION', 'READY_FOR_DELIVERY', 'DISPATCHED', 'DELIVERED', 'CANCELLED'));

alter table public.orders
  drop constraint if exists orders_payment_status_check;
alter table public.orders
  add constraint orders_payment_status_check
  check (payment_status in ('PENDING', 'COMPLETED', 'FAILED', 'REFUNDED'));

alter table public.orders
  drop constraint if exists orders_payment_method_check;
alter table public.orders
  add constraint orders_payment_method_check
  check (payment_method is null or payment_method in ('UPI', 'BANK_TRANSFER', 'CARD', 'CASH', 'OTHER'));

create or replace function public.febonic_validate_order_transition()
returns trigger
language plpgsql
as $$
begin
  if new.lifecycle_status = 'IN_PRODUCTION' and new.payment_status <> 'COMPLETED' then
    raise exception 'An order cannot enter production until payment is completed';
  end if;

  if tg_op = 'UPDATE' and old.lifecycle_status is distinct from new.lifecycle_status then
    if not (
      (old.lifecycle_status = 'DRAFT' and new.lifecycle_status in ('AWAITING_PAYMENT', 'CANCELLED'))
      or (old.lifecycle_status = 'AWAITING_PAYMENT' and new.lifecycle_status in ('PAYMENT_CONFIRMED', 'CANCELLED'))
      or (old.lifecycle_status = 'PAYMENT_CONFIRMED' and new.lifecycle_status in ('IN_PRODUCTION', 'CANCELLED'))
      or (old.lifecycle_status = 'IN_PRODUCTION' and new.lifecycle_status in ('READY_FOR_DELIVERY', 'CANCELLED'))
      or (old.lifecycle_status = 'READY_FOR_DELIVERY' and new.lifecycle_status in ('DISPATCHED', 'CANCELLED'))
      or (old.lifecycle_status = 'DISPATCHED' and new.lifecycle_status in ('DELIVERED', 'CANCELLED'))
      or (old.lifecycle_status = 'DELIVERED' and new.lifecycle_status = 'DELIVERED')
      or (old.lifecycle_status = 'CANCELLED' and new.lifecycle_status = 'CANCELLED')
    ) then
      raise exception 'Invalid order lifecycle transition: % -> %', old.lifecycle_status, new.lifecycle_status;
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists orders_validate_lifecycle on public.orders;
create trigger orders_validate_lifecycle
before insert or update of lifecycle_status, payment_status on public.orders
for each row execute function public.febonic_validate_order_transition();

create or replace function public.febonic_record_order_status()
returns trigger
language plpgsql
as $$
begin
  if old.lifecycle_status is distinct from new.lifecycle_status then
    insert into public.status_history (entity_type, entity_id, old_status, new_status, changed_by)
    values ('ORDER', new.order_id, old.lifecycle_status, new.lifecycle_status, new.updated_by);
  end if;
  return new;
end;
$$;

drop trigger if exists orders_record_status_history on public.orders;
create trigger orders_record_status_history
after update of lifecycle_status on public.orders
for each row execute function public.febonic_record_order_status();

-- One order can contain multiple custom items. No product catalogue or
-- inventory relationship is required.
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id text not null references public.orders(order_id) on delete cascade,
  item_code text not null unique default ('ITEM-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))),
  description text not null,
  specifications jsonb not null default '{}'::jsonb,
  quantity integer not null default 1,
  unit_price numeric(12, 2) not null default 0,
  total_amount numeric(12, 2) generated always as (quantity * unit_price) stored,
  production_status text not null default 'NOT_STARTED',
  notes text,
  work_id uuid,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint order_items_quantity_check check (quantity > 0),
  constraint order_items_unit_price_check check (unit_price >= 0),
  constraint order_items_production_status_check check (production_status in ('NOT_STARTED', 'IN_PROGRESS', 'QUALITY_CHECK', 'COMPLETED', 'REWORK', 'CANCELLED'))
);

create index if not exists order_items_order_idx on public.order_items (order_id);
create index if not exists order_items_production_status_idx on public.order_items (production_status);

create table if not exists public.sales (
  id uuid primary key default gen_random_uuid(),
  sales_code text not null unique default ('SALE-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))),
  order_id text not null unique references public.orders(order_id) on delete cascade,
  sales_staff_id uuid references public.users(id) on delete set null,
  status text not null default 'CREATED',
  confirmed_at timestamptz,
  notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint sales_status_check check (status in ('CREATED', 'CONFIRMED', 'COMPLETED', 'CANCELLED'))
);

create table if not exists public.work_orders (
  id uuid primary key default gen_random_uuid(),
  work_code text not null unique default ('WORK-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))),
  order_id text not null unique references public.orders(order_id) on delete cascade,
  sales_id uuid references public.sales(id) on delete set null,
  assigned_team text,
  status text not null default 'CREATED',
  required_by_date date,
  production_notes text,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint work_orders_status_check check (status in ('CREATED', 'ACCEPTED', 'IN_PROGRESS', 'QUALITY_CHECK', 'COMPLETED', 'CANCELLED'))
);

create table if not exists public.work_items (
  id uuid primary key default gen_random_uuid(),
  work_order_id uuid not null references public.work_orders(id) on delete cascade,
  order_item_id uuid not null unique references public.order_items(id) on delete cascade,
  status text not null default 'NOT_STARTED',
  instructions text,
  notes text,
  completed_at timestamptz,
  updated_at timestamptz not null default timezone('utc', now()),
  constraint work_items_status_check check (status in ('NOT_STARTED', 'IN_PROGRESS', 'QUALITY_CHECK', 'COMPLETED', 'REWORK', 'CANCELLED'))
);

create index if not exists work_orders_status_required_idx on public.work_orders (status, required_by_date);
create index if not exists work_items_work_order_status_idx on public.work_items (work_order_id, status);

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  order_id text not null unique references public.orders(order_id) on delete cascade,
  external_invoice_id text,
  invoice_status text not null default 'NOT_CREATED',
  invoice_date date,
  invoice_url text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint invoices_status_check check (invoice_status in ('NOT_CREATED', 'CREATED', 'CANCELLED'))
);

create table if not exists public.deliveries (
  id uuid primary key default gen_random_uuid(),
  delivery_code text not null unique default ('DEL-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))),
  order_id text not null unique references public.orders(order_id) on delete cascade,
  status text not null default 'NOT_PLANNED',
  scheduled_date date,
  delivery_address text,
  delivery_notes text,
  delivered_at timestamptz,
  received_by_name text,
  created_by uuid references public.users(id) on delete set null,
  updated_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint deliveries_status_check check (status in ('NOT_PLANNED', 'PLANNED', 'READY', 'OUT_FOR_DELIVERY', 'DELIVERED', 'FAILED', 'CANCELLED'))
);

create table if not exists public.dispatches (
  id uuid primary key default gen_random_uuid(),
  dispatch_code text not null unique default ('DSP-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))),
  delivery_id uuid not null unique references public.deliveries(id) on delete cascade,
  order_id text not null references public.orders(order_id) on delete cascade,
  status text not null default 'NOT_DISPATCHED',
  dispatch_date date,
  vehicle_number text,
  driver_name text,
  driver_phone text,
  tracking_reference text,
  proof_of_delivery_url text,
  notes text,
  created_by uuid references public.users(id) on delete set null,
  updated_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint dispatches_status_check check (status in ('NOT_DISPATCHED', 'DISPATCHED', 'IN_TRANSIT', 'DELIVERED', 'FAILED', 'RETURNED'))
);

create index if not exists deliveries_status_scheduled_idx on public.deliveries (status, scheduled_date);
create index if not exists dispatches_status_date_idx on public.dispatches (status, dispatch_date);

create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  feedback_code text not null unique default ('FDB-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))),
  order_id text not null references public.orders(order_id) on delete cascade,
  delivery_id uuid references public.deliveries(id) on delete set null,
  rating integer,
  comments text,
  status text not null default 'NEW',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint feedback_rating_check check (rating is null or (rating between 1 and 5)),
  constraint feedback_status_check check (status in ('NEW', 'REVIEWED', 'RESOLVED'))
);

create index if not exists feedback_order_idx on public.feedback (order_id);
create index if not exists feedback_rating_idx on public.feedback (rating);

create table if not exists public.status_history (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null,
  entity_id text not null,
  old_status text,
  new_status text not null,
  changed_by uuid references public.users(id) on delete set null,
  remarks text,
  created_at timestamptz not null default timezone('utc', now()),
  constraint status_history_entity_type_check check (entity_type in ('LEAD', 'ORDER', 'SALES', 'WORK_ORDER', 'WORK_ITEM', 'DELIVERY', 'DISPATCH', 'FEEDBACK'))
);

create index if not exists status_history_entity_idx
  on public.status_history (entity_type, entity_id, created_at desc);

-- Keep timestamps consistent for all new workflow records.
do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'users', 'leads', 'customers', 'orders', 'order_items', 'sales',
    'work_orders', 'work_items', 'invoices', 'deliveries', 'dispatches', 'feedback'
  ]
  loop
    execute format('drop trigger if exists %I_updated_at on public.%I', table_name, table_name);
    execute format(
      'create trigger %I_updated_at before update on public.%I for each row execute function public.febonic_set_updated_at()',
      table_name, table_name
    );
  end loop;
end $$;

-- These records contain staff and customer operational data. Keep access
-- server-side until authenticated staff policies are implemented.
alter table public.users enable row level security;
alter table public.leads enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.sales enable row level security;
alter table public.work_orders enable row level security;
alter table public.work_items enable row level security;
alter table public.invoices enable row level security;
alter table public.deliveries enable row level security;
alter table public.dispatches enable row level security;
alter table public.feedback enable row level security;
alter table public.status_history enable row level security;
