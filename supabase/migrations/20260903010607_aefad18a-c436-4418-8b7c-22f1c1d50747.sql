CREATE POLICY "Visitors can subscribe to marketing emails"
ON public.checkout_emails
FOR INSERT
TO anon, authenticated
WITH CHECK (marketing_opt_in = true);