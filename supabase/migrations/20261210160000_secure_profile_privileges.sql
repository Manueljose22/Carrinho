-- Keep profile privilege protection enforced by the database.
-- Profile creation must go through accept_invitation(), which validates and consumes the invitation.

DROP POLICY IF EXISTS profiles_insert_self_invitation_only ON public.profiles;

CREATE OR REPLACE FUNCTION public.protect_profile_privileges()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
begin
  if new.id is distinct from old.id
     or new.congregation_id is distinct from old.congregation_id then
    raise exception 'Não é permitido alterar o identificador ou congregação do perfil.'
      using errcode = '42501';
  end if;

  if (new.role is distinct from old.role
      or new.is_active is distinct from old.is_active) then

    if new.id = (select auth.uid()) then
      raise exception 'Não é permitido alterar a própria função ou estado da conta.'
        using errcode = '42501';
    end if;

    if not public.is_congregation_coordinator(old.congregation_id) then
      raise exception 'Só um coordenador da congregação pode gerir função/estado dos membros.'
        using errcode = '42501';
    end if;
  end if;

  return new;
end;
$function$;
