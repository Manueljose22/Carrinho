-- Restrict direct table privileges for the application roles.
-- RLS policies remain the row-level authorization boundary.
-- SECURITY DEFINER RPCs continue to perform their internal writes as the function owner.

REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM anon;
REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM authenticated;

-- Announcement read receipts: members can read/create/update their own receipt;
-- RLS determines which rows are accessible.
GRANT SELECT, INSERT, UPDATE
ON TABLE public.announcement_reads
TO authenticated;

-- Announcements: coordinator CRUD, with RLS enforcing coordinator access.
GRANT SELECT, INSERT, UPDATE, DELETE
ON TABLE public.announcements
TO authenticated;

-- Congregation records: members can read; coordinators can update.
GRANT SELECT, UPDATE
ON TABLE public.congregations
TO authenticated;

-- Invitations: coordinators can list/create/revoke unused invitations.
GRANT SELECT, INSERT, DELETE
ON TABLE public.invitations
TO authenticated;

-- Profiles: members can read and permitted profile changes are controlled by RLS
-- and the protect_profile_privileges trigger. Creation is through accept_invitation.
GRANT SELECT, UPDATE
ON TABLE public.profiles
TO authenticated;

-- Push device registrations are managed by the signed-in profile.
GRANT SELECT, INSERT, UPDATE, DELETE
ON TABLE public.push_devices
TO authenticated;

-- Service points: member read access and coordinator management.
GRANT SELECT, INSERT, UPDATE, DELETE
ON TABLE public.service_points
TO authenticated;

-- Shift signups: direct reads and coordinator updates only.
-- Signup and cancellation are exclusively handled by SECURITY DEFINER RPCs.
GRANT SELECT, UPDATE
ON TABLE public.shift_signups
TO authenticated;

-- Shifts: member read access and coordinator management.
GRANT SELECT, INSERT, UPDATE, DELETE
ON TABLE public.shifts
TO authenticated;
