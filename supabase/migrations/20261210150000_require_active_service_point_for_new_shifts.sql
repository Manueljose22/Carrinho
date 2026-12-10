-- Only new shift-to-location links must point to an active service point.
-- Existing shifts keep their original location when that location is paused.

create or replace function public.ensure_shift_service_point_active()
returns trigger
language plpgsql
set search_path = ''
as $function$
declare
  point_is_active boolean;
begin
  -- Allow edits to an existing shift to retain its current inactive location.
  if tg_op = 'UPDATE'
     and new.service_point_id is not distinct from old.service_point_id then
    return new;
  end if;

  select sp.is_active
    into point_is_active
    from public.service_points sp
   where sp.id = new.service_point_id
     and sp.congregation_id = new.congregation_id;

  if not found or point_is_active is distinct from true then
    raise exception using
      errcode = '23514',
      message = 'O ponto de serviço seleccionado está inactivo ou não pertence à congregação.';
  end if;

  return new;
end;
$function$;

drop trigger if exists shifts_require_active_service_point on public.shifts;

create trigger shifts_require_active_service_point
before insert or update of service_point_id
on public.shifts
for each row
execute function public.ensure_shift_service_point_active();
