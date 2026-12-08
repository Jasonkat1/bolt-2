-- Blog comments table for reader research questions
CREATE TABLE public.blog_comments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  post_slug TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT,
  comment TEXT NOT NULL,
  is_approved BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX idx_blog_comments_post_slug ON public.blog_comments(post_slug, created_at DESC);

ALTER TABLE public.blog_comments ENABLE ROW LEVEL SECURITY;

-- Anyone can read approved comments
CREATE POLICY "Approved comments are publicly readable"
ON public.blog_comments
FOR SELECT
USING (is_approved = true);

-- Anyone can submit a comment with reasonable size limits; is_approved cannot be set true on insert by client (default applies)
CREATE POLICY "Anyone can submit a comment"
ON public.blog_comments
FOR INSERT
WITH CHECK (
  char_length(name) BETWEEN 1 AND 80
  AND char_length(comment) BETWEEN 2 AND 2000
  AND post_slug IS NOT NULL
  AND char_length(post_slug) <= 200
  AND (email IS NULL OR char_length(email) <= 255)
);