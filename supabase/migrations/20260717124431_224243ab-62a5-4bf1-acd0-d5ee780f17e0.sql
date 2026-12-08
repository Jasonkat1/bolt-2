-- Ensure new reviews cannot be self-approved
DROP POLICY IF EXISTS "Only past customers can create reviews" ON public.reviews;
CREATE POLICY "Only past customers can create reviews"
ON public.reviews
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = user_id
  AND is_approved = false
  AND EXISTS (
    SELECT 1 FROM public.orders
    WHERE orders.user_id = auth.uid()
      AND orders.status <> ALL (ARRAY['pending','cancelled'])
      AND orders.deleted_at IS NULL
  )
);

-- Lock down has_role SECURITY DEFINER function
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO service_role;
