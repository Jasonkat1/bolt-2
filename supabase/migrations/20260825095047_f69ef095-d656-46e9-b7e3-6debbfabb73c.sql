ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS landing_page_slug text,
  ADD COLUMN IF NOT EXISTS seo_title text,
  ADD COLUMN IF NOT EXISTS seo_description text,
  ADD COLUMN IF NOT EXISTS short_description text,
  ADD COLUMN IF NOT EXISTS research_overview text,
  ADD COLUMN IF NOT EXISTS coa_url text,
  ADD COLUMN IF NOT EXISTS primary_keyword text,
  ADD COLUMN IF NOT EXISTS secondary_keywords text[],
  ADD COLUMN IF NOT EXISTS faq_items jsonb,
  ADD COLUMN IF NOT EXISTS is_indexable boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS canonical_url text,
  ADD COLUMN IF NOT EXISTS landing_page_enabled boolean NOT NULL DEFAULT true;

UPDATE public.products
SET landing_page_slug = COALESCE(landing_page_slug, slug),
    coa_url = COALESCE(coa_url, '/coa/' || id::text),
    canonical_url = COALESCE(canonical_url, 'https://www.aminofuellabs.com/buy/' || COALESCE(landing_page_slug, slug))
WHERE slug IS NOT NULL;

-- Variant child products share their parent slug; they must not own a landing page.
UPDATE public.products
SET landing_page_enabled = false,
    is_indexable = false,
    canonical_url = 'https://www.aminofuellabs.com/buy/' || landing_page_slug
WHERE id IN (13, 37, 38, 39, 44, 46, 998);

-- One landing page per slug (only enabled pages participate in the unique index).
CREATE UNIQUE INDEX IF NOT EXISTS products_unique_landing_page_slug
  ON public.products (LOWER(landing_page_slug))
  WHERE landing_page_slug IS NOT NULL AND landing_page_enabled;