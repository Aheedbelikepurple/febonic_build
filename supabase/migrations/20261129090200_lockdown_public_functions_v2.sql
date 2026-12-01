-- Internal trigger/helpers must not be callable through the public Data API.

revoke execute on function public.handle_order_status_change() from public, anon, authenticated;
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
revoke execute on function public.febonic_set_updated_at() from public, anon, authenticated;
revoke execute on function public.febonic_validate_order_transition() from public, anon, authenticated;
revoke execute on function public.febonic_record_order_status() from public, anon, authenticated;
revoke execute on function public.customer_agent_set_updated_at() from public, anon, authenticated;
