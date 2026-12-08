
-- Drop the existing insert policy
DROP POLICY "Authenticated users can create reviews" ON public.reviews;

-- Create new insert policy that only allows users with past orders
CREATE POLICY "Only past customers can create reviews"
ON public.reviews
FOR INSERT
WITH CHECK (
  auth.uid() = user_id
  AND EXISTS (
    SELECT 1 FROM public.orders
    WHERE orders.user_id = auth.uid()
      AND orders.status NOT IN ('pending', 'cancelled')
      AND orders.deleted_at IS NULL
  )
);
