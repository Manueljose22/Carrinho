-- Validate a publisher invitation before allowing account registration.
create extension if not exists pgcrypto with schema extensions;

create or replace function public.validate_invitation(p_token text)
returns table (
  valid boolean,
  congregation_name text,
  invited_by_name text
)
language sql
security definer
set search_path = public, extensions
as $$
  select
    (i.id is not null) as valid,
    c.name as congregation_name,
    p.full_name as invited_by_name
  from (select 1) seed
  left join public.invitations i
    on i.token_hash = encode(extensions.digest(coalesce(trim(p_token), ''), 'sha256'), 'hex')
   and i.used_at is null
   and i.expires_at > now()
  left join public.congregations c on c.id = i.congregation_id
  left join public.profiles p on p.id = i.created_by;
$$;

revoke all on function public.validate_invitation(text) from public;
grant execute on function public.validate_invitation(text) to anon, authenticated;
