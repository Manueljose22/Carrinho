-- Cancel active signups for future shifts when a member is deactivated.
-- Past shifts and their signup history remain unchanged.

create or replace function public.cancel_future_signups_on_profile_deactivation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if old.is_active = true and new.is_active = false then
    update public.shift_signups ss
       set status = 'cancelled',
           cancelled_at = now()
     where ss.profile_id = new.id
       and ss.status = 'active'
       and exists (
         select 1
           from public.shifts s
          where s.id = ss.shift_id
            and s.starts_at > now()
            and s.status <> 'cancelled'
       );
  end if;

  return new;
end;
$function$;

drop trigger if exists profiles_cancel_future_signups_on_deactivation
  on public.profiles;

create trigger profiles_cancel_future_signups_on_deactivation
after update of is_active on public.profiles
for each row
when (old.is_active is true and new.is_active is false)
execute function public.cancel_future_signups_on_profile_deactivation();
