
CREATE TABLE public.checkout_customers (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  email text NOT NULL,
  first_name text,
  last_name text,
  phone text,
  address_line1 text,
  city text,
  state text,
  zip_code text,
  order_number text,
  item_count integer,
  order_total numeric,
  source text NOT NULL DEFAULT 'manual_checkout'
);

CREATE INDEX checkout_customers_email_idx ON public.checkout_customers (email);
CREATE INDEX checkout_customers_created_at_idx ON public.checkout_customers (created_at DESC);

ALTER TABLE public.checkout_customers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "No client read access to checkout customers"
  ON public.checkout_customers FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY "No client insert access to checkout customers"
  ON public.checkout_customers FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY "No client update access to checkout customers"
  ON public.checkout_customers FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY "No client delete access to checkout customers"
  ON public.checkout_customers FOR DELETE TO anon, authenticated USING (false);
