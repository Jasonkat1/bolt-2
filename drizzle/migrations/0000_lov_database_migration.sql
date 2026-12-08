ALTER TABLE public.blog_posts ADD COLUMN IF NOT EXISTS external_id text;
CREATE UNIQUE INDEX IF NOT EXISTS blog_posts_external_id_key ON public.blog_posts (external_id) WHERE external_id IS NOT NULL;