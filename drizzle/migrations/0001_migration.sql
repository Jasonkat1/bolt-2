DROP INDEX IF EXISTS public.blog_posts_external_id_key;
ALTER TABLE public.blog_posts ADD CONSTRAINT blog_posts_external_id_key UNIQUE (external_id);