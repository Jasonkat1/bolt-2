CREATE TABLE public.checkout_emails (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  source text NOT NULL DEFAULT 'checkout',
  marketing_opt_in boolean,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_checkout_emails_email ON public.checkout_emails (lower(email));
CREATE INDEX idx_checkout_emails_created_at ON public.checkout_emails (created_at DESC);

ALTER TABLE public.checkout_emails ENABLE ROW LEVEL SECURITY;

-- No public policies: only service-role (used by edge functions) can read/write.
-- Authenticated users have no access; anon role has no access.
