ALTER TABLE public.email_idempotency ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.email_idempotency FROM anon, authenticated;
GRANT ALL ON public.email_idempotency TO service_role;