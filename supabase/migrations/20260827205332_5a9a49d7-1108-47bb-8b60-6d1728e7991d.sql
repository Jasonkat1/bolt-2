CREATE TABLE IF NOT EXISTS public.email_send_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  template text NOT NULL,
  recipient text NOT NULL,
  status text NOT NULL,
  kind text NOT NULL DEFAULT 'transactional',
  provider_message_id text,
  error_message text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS email_send_log_recipient_idx ON public.email_send_log (recipient, created_at DESC);
GRANT ALL ON public.email_send_log TO service_role;
GRANT SELECT ON public.email_send_log TO authenticated;
ALTER TABLE public.email_send_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view email send log" ON public.email_send_log FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE TABLE IF NOT EXISTS public.email_idempotency (
  idempotency_key text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.email_idempotency TO service_role;
ALTER TABLE public.email_idempotency ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.email_suppressions (
  email text PRIMARY KEY,
  reason text NOT NULL DEFAULT 'unsubscribed',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.email_suppressions TO service_role;
GRANT SELECT ON public.email_suppressions TO authenticated;
ALTER TABLE public.email_suppressions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view suppressions" ON public.email_suppressions FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));