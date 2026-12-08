CREATE POLICY "Users can delete their own payment preferences"
ON public.payment_preferences
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);