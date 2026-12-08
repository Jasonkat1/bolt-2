-- Lock down orders: customers cannot modify orders after insert
DROP POLICY IF EXISTS "Users can update their own orders" ON public.orders;

-- Lock down order_items: customers cannot modify or delete items after insert
DROP POLICY IF EXISTS "Users can update their own order items" ON public.order_items;
DROP POLICY IF EXISTS "Users can delete their own order items" ON public.order_items;

-- Explicit deny policies on checkout_emails (defense in depth; only service role bypasses RLS)
CREATE POLICY "No client read access to checkout emails"
  ON public.checkout_emails FOR SELECT TO anon, authenticated
  USING (false);

CREATE POLICY "No client insert access to checkout emails"
  ON public.checkout_emails FOR INSERT TO anon, authenticated
  WITH CHECK (false);

CREATE POLICY "No client update access to checkout emails"
  ON public.checkout_emails FOR UPDATE TO anon, authenticated
  USING (false) WITH CHECK (false);

CREATE POLICY "No client delete access to checkout emails"
  ON public.checkout_emails FOR DELETE TO anon, authenticated
  USING (false);
