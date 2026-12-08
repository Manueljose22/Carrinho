create or replace function public.coordinator_add_shift_signup(
  p_shift_id uuid,
  p_profile_id uuid
)
returns public.shift_signups
language plpgsql
security definer
set search_path to ''
as $function$
declare
  uid uuid;
  target_shift public.shifts;
  target_profile public.profiles;
  active_count integer;
  result_row public.shift_signups;
begin
  uid := (select auth.uid());

  if uid is null then
    raise exception 'É necessário iniciar sessão.' using errcode = '28000';
  end if;

  select *
    into target_shift
    from public.shifts
   where id = p_shift_id
   for update;

  if not found then
    raise exception 'Turno não encontrado.' using errcode = '22023';
  end if;

  if not public.is_congregation_coordinator(target_shift.congregation_id) then
    raise exception 'Apenas o coordenador da congregação pode gerir inscrições.' using errcode = '42501';
  end if;

  if target_shift.status <> 'open' or target_shift.starts_at <= now() then
    raise exception 'Este turno não está disponível para inscrição.' using errcode = '22023';
  end if;

  select *
    into target_profile
    from public.profiles
   where id = p_profile_id
     and congregation_id = target_shift.congregation_id
     and is_active;

  if not found then
    raise exception 'Publicador activo não encontrado nesta congregação.' using errcode = '42501';
  end if;

  select count(*)
    into active_count
    from public.shift_signups
   where shift_id = p_shift_id
     and status = 'active';

  if active_count >= target_shift.max_participants then
    raise exception 'Este turno já está completo.' using errcode = '23514';
  end if;

  insert into public.shift_signups(shift_id, profile_id, status, cancelled_at)
  values (p_shift_id, p_profile_id, 'active', null)
  returning * into result_row;

  return result_row;
exception
  when unique_violation then
    raise exception 'Este publicador já está inscrito neste turno.' using errcode = '23505';
end;
$function$;

revoke all on function public.coordinator_add_shift_signup(uuid, uuid) from public;
revoke all on function public.coordinator_add_shift_signup(uuid, uuid) from anon;
grant execute on function public.coordinator_add_shift_signup(uuid, uuid) to authenticated;
