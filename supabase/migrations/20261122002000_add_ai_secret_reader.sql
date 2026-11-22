-- Service-role-only reader for provider keys stored in Supabase Vault.
-- Edge functions call this with the service-role client; clients cannot.

create or replace function public.get_ai_secret(p_name text)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select ds.decrypted_secret
  from vault.decrypted_secrets ds
  where ds.name = p_name
  limit 1
$$;

revoke all on function public.get_ai_secret(text) from public;
revoke all on function public.get_ai_secret(text) from anon, authenticated;
grant execute on function public.get_ai_secret(text) to service_role;

comment on function public.get_ai_secret(text) is
  'Service-role-only reader for edge-function provider keys stored in Supabase Vault.';
