-- Restrict loyalty_points updates: users cannot change their own loyalty_points via API
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;

CREATE POLICY "Users can update their own profile"
ON public.profiles
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (
  auth.uid() = user_id
  AND loyalty_points = (SELECT loyalty_points FROM public.profiles WHERE user_id = auth.uid())
);