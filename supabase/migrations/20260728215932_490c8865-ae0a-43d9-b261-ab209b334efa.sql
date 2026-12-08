REVOKE ALL ON public.reviews FROM anon;
REVOKE ALL ON public.reviews FROM authenticated;
GRANT SELECT (id, reviewer_name, product_name, rating, review_text, is_approved, created_at) ON public.reviews TO anon;
GRANT SELECT (id, reviewer_name, product_name, rating, review_text, is_approved, created_at) ON public.reviews TO authenticated;
GRANT INSERT (user_id, reviewer_name, product_name, rating, review_text) ON public.reviews TO authenticated;
GRANT UPDATE (reviewer_name, product_name, rating, review_text) ON public.reviews TO authenticated;
GRANT DELETE ON public.reviews TO authenticated;
GRANT ALL ON public.reviews TO service_role;