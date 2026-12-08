-- Prevent public exposure of reviews.user_id via the Data API
REVOKE SELECT (user_id) ON public.reviews FROM anon;
REVOKE SELECT (user_id) ON public.reviews FROM authenticated;