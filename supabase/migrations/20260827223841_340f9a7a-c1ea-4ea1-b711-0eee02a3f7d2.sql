CREATE POLICY "No client access to email idempotency"
ON public.email_idempotency
FOR ALL
TO anon, authenticated
USING (false)
WITH CHECK (false);