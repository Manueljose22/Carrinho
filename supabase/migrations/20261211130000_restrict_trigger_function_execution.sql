-- Restrict direct execution of trigger-only helper functions.
-- PostgreSQL does not require callers to have EXECUTE on a trigger
-- function when the function is invoked by a trigger.

REVOKE EXECUTE ON FUNCTION public.ensure_shift_service_point_active()
    FROM PUBLIC, anon, authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.set_updated_at()
    FROM PUBLIC, anon, authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.validate_shift_capacity()
    FROM PUBLIC, anon, authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.validate_shift_start_date()
    FROM PUBLIC, anon, authenticated, service_role;
