-- Give each transition into the cancelled state its own stable identifier.
-- Repeated requests for one cancellation share the identifier; a later
-- cancellation after reactivation receives a new one.
ALTER TABLE public.shifts
  ADD COLUMN cancellation_id uuid NOT NULL DEFAULT gen_random_uuid();

ALTER TABLE public.shifts
  ADD CONSTRAINT shifts_id_cancellation_id_key UNIQUE (id, cancellation_id);

CREATE OR REPLACE FUNCTION public.assign_shift_cancellation_id()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $function$
BEGIN
  IF NEW.status = 'cancelled' AND OLD.status IS DISTINCT FROM NEW.status THEN
    NEW.cancellation_id := gen_random_uuid();
  END IF;

  RETURN NEW;
END;
$function$;

CREATE TRIGGER assign_shift_cancellation_id_before_cancel
BEFORE UPDATE OF status ON public.shifts
FOR EACH ROW
EXECUTE FUNCTION public.assign_shift_cancellation_id();

REVOKE EXECUTE ON FUNCTION public.assign_shift_cancellation_id()
  FROM PUBLIC, anon, authenticated, service_role;

-- The table is intentionally inaccessible to application roles; the Edge Function
-- uses the SECURITY DEFINER RPCs below through the service_role key.

CREATE TABLE public.shift_cancellation_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shift_id uuid NOT NULL,
  cancellation_id uuid NOT NULL UNIQUE,
  congregation_id uuid NOT NULL
    REFERENCES public.congregations(id) ON DELETE RESTRICT,
  status text NOT NULL DEFAULT 'processing'
    CHECK (status IN ('processing', 'completed', 'failed_before_send', 'uncertain')),
  attempts integer NOT NULL DEFAULT 1 CHECK (attempts > 0),
  recipients integer NOT NULL DEFAULT 0 CHECK (recipients >= 0),
  devices integer NOT NULL DEFAULT 0 CHECK (devices >= 0),
  sent integer NOT NULL DEFAULT 0 CHECK (sent >= 0),
  failed integer NOT NULL DEFAULT 0 CHECK (failed >= 0),
  uncertain integer NOT NULL DEFAULT 0 CHECK (uncertain >= 0),
  last_error text,
  started_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT shift_cancellation_notifications_shift_cycle_fk
    FOREIGN KEY (shift_id, cancellation_id)
    REFERENCES public.shifts(id, cancellation_id) ON DELETE CASCADE
);

ALTER TABLE public.shift_cancellation_notifications ENABLE ROW LEVEL SECURITY;

REVOKE ALL PRIVILEGES
ON TABLE public.shift_cancellation_notifications
FROM PUBLIC, anon, authenticated, service_role;

-- Atomically acquire a notification attempt. Only a known pre-send failure
-- can be retried; processing/completed/uncertain records are never resent.
CREATE OR REPLACE FUNCTION public.claim_shift_cancellation_notification(
  p_shift_id uuid,
  p_cancellation_id uuid,
  p_congregation_id uuid
)
RETURNS TABLE (
  claimed boolean,
  notification_status text,
  attempts integer
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_status text;
  v_attempts integer;
BEGIN
  IF p_shift_id IS NULL OR p_cancellation_id IS NULL OR p_congregation_id IS NULL THEN
    RAISE EXCEPTION 'Identificadores do turno, do cancelamento e da congregação são obrigatórios.'
      USING ERRCODE = '22004';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM public.shifts s
    WHERE s.id = p_shift_id
      AND s.cancellation_id = p_cancellation_id
      AND s.congregation_id = p_congregation_id
      AND s.status = 'cancelled'
  ) THEN
    RAISE EXCEPTION 'Turno cancelado não encontrado nesta congregação.'
      USING ERRCODE = 'P0002';
  END IF;

  INSERT INTO public.shift_cancellation_notifications AS existing (
    shift_id,
    cancellation_id,
    congregation_id,
    status,
    attempts
  )
  VALUES (
    p_shift_id,
    p_cancellation_id,
    p_congregation_id,
    'processing',
    1
  )
  ON CONFLICT (cancellation_id) DO UPDATE
  SET
    status = 'processing',
    attempts = existing.attempts + 1,
    recipients = 0,
    devices = 0,
    sent = 0,
    failed = 0,
    uncertain = 0,
    last_error = NULL,
    started_at = now(),
    finished_at = NULL,
    updated_at = now()
  WHERE existing.status = 'failed_before_send'
  RETURNING existing.status, existing.attempts
  INTO v_status, v_attempts;

  IF FOUND THEN
    RETURN QUERY SELECT true, v_status, v_attempts;
    RETURN;
  END IF;

  SELECT n.status, n.attempts
  INTO v_status, v_attempts
  FROM public.shift_cancellation_notifications n
  WHERE n.cancellation_id = p_cancellation_id;

  RETURN QUERY SELECT false, v_status, v_attempts;
END;
$function$;

-- Finalize only the currently acquired attempt. A known pre-send failure is
-- retryable; uncertain outcomes are deliberately terminal to prevent duplicates.
CREATE OR REPLACE FUNCTION public.finish_shift_cancellation_notification(
  p_shift_id uuid,
  p_cancellation_id uuid,
  p_status text,
  p_recipients integer,
  p_devices integer,
  p_sent integer,
  p_failed integer,
  p_uncertain integer,
  p_last_error text DEFAULT NULL
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  IF p_shift_id IS NULL OR p_cancellation_id IS NULL OR p_status IS NULL
     OR p_status NOT IN ('completed', 'failed_before_send', 'uncertain') THEN
    RAISE EXCEPTION 'Estado final inválido.'
      USING ERRCODE = '22023';
  END IF;

  IF p_recipients IS NULL OR p_devices IS NULL OR p_sent IS NULL
     OR p_failed IS NULL OR p_uncertain IS NULL
     OR p_recipients < 0 OR p_devices < 0 OR p_sent < 0
     OR p_failed < 0 OR p_uncertain < 0 THEN
    RAISE EXCEPTION 'Os contadores não podem ser negativos.'
      USING ERRCODE = '22023';
  END IF;

  UPDATE public.shift_cancellation_notifications n
  SET
    status = p_status,
    recipients = p_recipients,
    devices = p_devices,
    sent = p_sent,
    failed = p_failed,
    uncertain = p_uncertain,
    last_error = left(p_last_error, 1000),
    finished_at = now(),
    updated_at = now()
  WHERE n.shift_id = p_shift_id
    AND n.cancellation_id = p_cancellation_id
    AND n.status = 'processing';

  RETURN FOUND;
END;
$function$;

REVOKE ALL ON FUNCTION public.claim_shift_cancellation_notification(uuid, uuid, uuid)
  FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.finish_shift_cancellation_notification(
  uuid, uuid, text, integer, integer, integer, integer, integer, text
) FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.claim_shift_cancellation_notification(uuid, uuid, uuid)
  TO service_role;
GRANT EXECUTE ON FUNCTION public.finish_shift_cancellation_notification(
  uuid, uuid, text, integer, integer, integer, integer, integer, text
) TO service_role;
