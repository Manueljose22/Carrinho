-- Harden SECURITY DEFINER function execution privileges.
-- Trigger functions are invoked by PostgreSQL triggers; callers do not need
-- EXECUTE privileges to cause an already-installed trigger to fire.
REVOKE EXECUTE ON FUNCTION public.cancel_future_signups_on_profile_deactivation()
  FROM PUBLIC, anon, authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.protect_profile_privileges()
  FROM PUBLIC, anon, authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.validate_shift_relations()
  FROM PUBLIC, anon, authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.validate_signup_relations()
  FROM PUBLIC, anon, authenticated, service_role;

-- These helpers are used by authenticated RLS policies. Keep authenticated
-- execution, but remove the unnecessary anonymous grant.
REVOKE EXECUTE ON FUNCTION public.is_congregation_member(uuid)
  FROM anon;

REVOKE EXECUTE ON FUNCTION public.is_congregation_coordinator(uuid)
  FROM anon;

-- validate_invitation is intentionally callable before login. Its function
-- body already schema-qualifies referenced objects, so an empty search_path
-- provides additional protection against object shadowing.
ALTER FUNCTION public.validate_invitation(text) SET search_path = '';
