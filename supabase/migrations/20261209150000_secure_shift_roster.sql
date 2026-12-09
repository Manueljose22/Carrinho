-- Secure shift occupancy and conditional participant visibility.
create or replace function public.get_shift_roster(p_shift_ids uuid[])
returns table (
  shift_id uuid,
  active_count integer,
  is_signed_up boolean,
  participants jsonb
)
language plpgsql
security definer
set search_path = ''
as $function$
declare
  current_user_id uuid := auth.uid();
  current_congregation_id uuid;
  current_role text;
begin
  if current_user_id is null then
    raise exception 'É necessário iniciar sessão.' using errcode = '28000';
  end if;

  select p.congregation_id, p.role
    into current_congregation_id, current_role
    from public.profiles p
   where p.id = current_user_id
     and p.is_active = true;

  if current_congregation_id is null then
    raise exception 'Perfil activo não encontrado.' using errcode = '42501';
  end if;

  return query
  select
    s.id,
    count(ss.id)::integer as active_count,
    coalesce(bool_or(ss.profile_id = current_user_id), false) as is_signed_up,
    case
      when current_role = 'coordinator'
        or bool_or(ss.profile_id = current_user_id)
      then coalesce(
        jsonb_agg(
          jsonb_build_object(
            'id', ss.id,
            'profile_id', p.id,
            'full_name', p.full_name
          ) order by ss.signed_up_at
        ) filter (where ss.id is not null),
        '[]'::jsonb
      )
      else '[]'::jsonb
    end as participants
  from public.shifts s
  left join public.shift_signups ss
    on ss.shift_id = s.id
   and ss.status = 'active'
  left join public.profiles p
    on p.id = ss.profile_id
   and p.is_active = true
  where s.id = any(coalesce(p_shift_ids, array[]::uuid[]))
    and s.congregation_id = current_congregation_id
    and public.is_congregation_member(s.congregation_id)
  group by s.id;

end;
$function$;

revoke all on function public.get_shift_roster(uuid[]) from public;
revoke all on function public.get_shift_roster(uuid[]) from anon;
grant execute on function public.get_shift_roster(uuid[]) to authenticated;
