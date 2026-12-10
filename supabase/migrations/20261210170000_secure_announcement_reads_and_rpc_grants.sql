-- Restrict announcement read updates to announcements visible within the
-- authenticated member's own congregation. Also remove unnecessary anon
-- execution grants from authenticated-only RPCs.

DROP POLICY IF EXISTS announcement_reads_update_own
  ON public.announcement_reads;

CREATE POLICY announcement_reads_update_own
  ON public.announcement_reads
  FOR UPDATE
  TO authenticated
  USING (
    profile_id = (SELECT auth.uid())
    AND EXISTS (
      SELECT 1
      FROM public.announcements AS a
      WHERE a.id = announcement_reads.announcement_id
        AND public.is_congregation_member(a.congregation_id)
    )
  )
  WITH CHECK (
    profile_id = (SELECT auth.uid())
    AND EXISTS (
      SELECT 1
      FROM public.announcements AS a
      WHERE a.id = announcement_reads.announcement_id
        AND public.is_congregation_member(a.congregation_id)
    )
  );

REVOKE EXECUTE ON FUNCTION public.accept_invitation(text, text, text)
  FROM anon;

REVOKE EXECUTE ON FUNCTION public.signup_for_shift(uuid)
  FROM anon;

REVOKE EXECUTE ON FUNCTION public.cancel_shift_signup(uuid)
  FROM anon;
