REVOKE SELECT (user_id) ON public.reviews FROM anon, authenticated, PUBLIC;
GRANT SELECT (id, reviewer_name, product_name, rating, review_text, is_approved, created_at) ON public.reviews TO anon, authenticated;
GRANT INSERT (user_id, reviewer_name, product_name, rating, review_text) ON public.reviews TO authenticated;