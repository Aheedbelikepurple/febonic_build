-- Customer-facing Shopify agent schema.
-- This migration is intentionally additive. It does not change the existing
-- owner/operations tables and does not grant browser clients direct access.

create extension if not exists pgcrypto;

create or replace function public.customer_agent_set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create table if not exists public.customer_agent_sessions (
  id uuid primary key default gen_random_uuid(),
  channel text not null default 'shopify',
  shop_domain text not null,
  shopify_customer_gid text,
  internal_customer_id text,
  anonymous_session_hash text,
  status text not null default 'active',
  last_seen_at timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint customer_agent_sessions_channel_check
    check (channel in ('shopify', 'web', 'other')),
  constraint customer_agent_sessions_status_check
    check (status in ('active', 'closed', 'handed_off'))
);

create index if not exists customer_agent_sessions_shop_customer_idx
  on public.customer_agent_sessions (shop_domain, shopify_customer_gid);

create index if not exists customer_agent_sessions_internal_customer_idx
  on public.customer_agent_sessions (internal_customer_id);

create table if not exists public.customer_agent_messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.customer_agent_sessions(id) on delete cascade,
  role text not null,
  content text not null,
  tool_name text,
  tool_arguments jsonb,
  tool_result jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  constraint customer_agent_messages_role_check
    check (role in ('user', 'assistant', 'tool', 'system'))
);

create index if not exists customer_agent_messages_session_created_idx
  on public.customer_agent_messages (session_id, created_at);

create table if not exists public.customer_enquiries (
  id uuid primary key default gen_random_uuid(),
  enquiry_code text not null unique,
  session_id uuid references public.customer_agent_sessions(id) on delete set null,
  shop_domain text not null,
  shopify_customer_gid text,
  internal_customer_id text,
  name text not null,
  email text,
  phone text,
  message text not null,
  status text not null default 'new',
  assigned_to text,
  resolution_notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint customer_enquiries_status_check
    check (status in ('new', 'in_progress', 'resolved', 'cancelled'))
);

create index if not exists customer_enquiries_status_created_idx
  on public.customer_enquiries (status, created_at);

create index if not exists customer_enquiries_contact_idx
  on public.customer_enquiries (email, phone);

create table if not exists public.appointment_requests (
  id uuid primary key default gen_random_uuid(),
  request_code text not null unique,
  session_id uuid references public.customer_agent_sessions(id) on delete set null,
  shop_domain text not null,
  shopify_customer_gid text,
  internal_customer_id text,
  name text not null,
  email text,
  phone text,
  requested_start_at timestamptz not null,
  requested_end_at timestamptz,
  timezone text not null default 'Asia/Kolkata',
  provider text,
  external_event_id text,
  status text not null default 'requested',
  notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint appointment_requests_status_check
    check (status in ('requested', 'confirmed', 'declined', 'cancelled', 'completed'))
);

create index if not exists appointment_requests_status_start_idx
  on public.appointment_requests (status, requested_start_at);

create table if not exists public.shopify_order_links (
  id uuid primary key default gen_random_uuid(),
  shop_domain text not null,
  shopify_order_gid text not null,
  shopify_order_name text,
  shopify_customer_gid text,
  internal_order_id text,
  internal_customer_id text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint shopify_order_links_shop_order_unique
    unique (shop_domain, shopify_order_gid)
);

create index if not exists shopify_order_links_customer_idx
  on public.shopify_order_links (shop_domain, shopify_customer_gid);

create index if not exists shopify_order_links_internal_order_idx
  on public.shopify_order_links (internal_order_id);

create table if not exists public.customer_order_verifications (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.customer_agent_sessions(id) on delete cascade,
  order_reference text not null,
  identity_hash text not null,
  otp_hash text,
  status text not null default 'pending',
  attempts integer not null default 0,
  expires_at timestamptz not null,
  verified_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  constraint customer_order_verifications_status_check
    check (status in ('pending', 'verified', 'expired', 'failed')),
  constraint customer_order_verifications_attempts_check
    check (attempts >= 0 and attempts <= 10)
);

create index if not exists customer_order_verifications_session_idx
  on public.customer_order_verifications (session_id, created_at desc);

create index if not exists customer_order_verifications_order_idx
  on public.customer_order_verifications (order_reference, status);

drop trigger if exists customer_agent_sessions_updated_at on public.customer_agent_sessions;
create trigger customer_agent_sessions_updated_at
before update on public.customer_agent_sessions
for each row execute function public.customer_agent_set_updated_at();

drop trigger if exists customer_enquiries_updated_at on public.customer_enquiries;
create trigger customer_enquiries_updated_at
before update on public.customer_enquiries
for each row execute function public.customer_agent_set_updated_at();

drop trigger if exists appointment_requests_updated_at on public.appointment_requests;
create trigger appointment_requests_updated_at
before update on public.appointment_requests
for each row execute function public.customer_agent_set_updated_at();

drop trigger if exists shopify_order_links_updated_at on public.shopify_order_links;
create trigger shopify_order_links_updated_at
before update on public.shopify_order_links
for each row execute function public.customer_agent_set_updated_at();

-- All writes should go through server-side routes using the Supabase secret key.
-- RLS is enabled with no browser policies so anonymous storefront clients cannot
-- read sessions, messages, enquiries, appointments, links, or verification data.
alter table public.customer_agent_sessions enable row level security;
alter table public.customer_agent_messages enable row level security;
alter table public.customer_enquiries enable row level security;
alter table public.appointment_requests enable row level security;
alter table public.shopify_order_links enable row level security;
alter table public.customer_order_verifications enable row level security;
