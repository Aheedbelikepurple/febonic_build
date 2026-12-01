-- Cross-entity audit trail and server-generated legacy-compatible codes.

alter table public.customers
  alter column customer_id set default ('CUS-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)));

alter table public.orders
  alter column order_id set default ('ORD-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)));

alter table public.products
  alter column product_id set default ('PROD-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)));

create table if not exists public.audit_log (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null,
  entity_id text not null,
  action text not null,
  actor text,
  occurred_at timestamptz not null default timezone('utc', now()),
  source text not null default 'server',
  reason text,
  old_status text,
  new_status text,
  metadata jsonb not null default '{}'::jsonb
);

create index if not exists audit_log_entity_idx
  on public.audit_log (entity_type, entity_id, occurred_at desc);
create index if not exists audit_log_occurred_at_idx
  on public.audit_log (occurred_at desc);
create index if not exists audit_log_actor_idx
  on public.audit_log (actor);

alter table public.audit_log enable row level security;
