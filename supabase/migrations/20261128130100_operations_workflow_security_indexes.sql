-- Security and foreign-key index follow-up for the operations workflow.

alter function public.febonic_set_updated_at() set search_path = public, pg_catalog;
alter function public.febonic_validate_order_transition() set search_path = public, pg_catalog;
alter function public.febonic_record_order_status() set search_path = public, pg_catalog;

create index if not exists leads_assigned_to_idx on public.leads (assigned_to);
create index if not exists orders_lead_id_idx on public.orders (lead_id);
create index if not exists orders_created_by_idx on public.orders (created_by);
create index if not exists orders_updated_by_idx on public.orders (updated_by);
create index if not exists sales_sales_staff_id_idx on public.sales (sales_staff_id);
create index if not exists work_orders_sales_id_idx on public.work_orders (sales_id);
create index if not exists deliveries_created_by_idx on public.deliveries (created_by);
create index if not exists deliveries_updated_by_idx on public.deliveries (updated_by);
create index if not exists dispatches_order_id_idx on public.dispatches (order_id);
create index if not exists dispatches_created_by_idx on public.dispatches (created_by);
create index if not exists dispatches_updated_by_idx on public.dispatches (updated_by);
create index if not exists feedback_delivery_id_idx on public.feedback (delivery_id);
create index if not exists status_history_changed_by_idx on public.status_history (changed_by);
