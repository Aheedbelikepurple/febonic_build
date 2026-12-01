-- Harden the customer-agent timestamp trigger function.

alter function public.customer_agent_set_updated_at()
  set search_path = public, pg_catalog;
