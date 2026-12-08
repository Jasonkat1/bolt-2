# Targeted SEO recovery

## Scope
- Restore product-specific meta descriptions by prefixing the current catalog product name to the existing approved wording, while retaining the current description-length clamp.
- Make trailing-slash legacy product URLs redirect directly to their final canonical `/buy/` destination in one permanent redirect.
- Preserve all titles, headings, canonicals, page content, structured-data generators, sitemap rules, commerce behavior, tracking, and performance work.

## Validation
- Regenerate SEO outputs through the existing project pipeline without adding or duplicating files.
- Run the existing product SEO, catalog, category, and production build checks.
- Verify generated descriptions remain unique, correctly clamped, and reflected in server-rendered metadata and structured data.
- Verify representative legacy URLs with trailing slashes return one 301 directly to the canonical `/buy/` page.
- Review the final source diff and keep the update unpublished.

## Technical details
- Edit only `src/data/productLandingRegistry.ts` and `src/server.ts`, adapting the supplied hunks to current source.
- Reuse the existing `resolveProductRedirect` helper; do not introduce a second redirect map or SEO implementation.
