DROP POLICY IF EXISTS "Anyone can submit a comment" ON public.blog_comments;
ALTER TABLE public.blog_comments DROP COLUMN IF EXISTS email;
CREATE POLICY "Anyone can submit a comment"
  ON public.blog_comments
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (is_approved = false);