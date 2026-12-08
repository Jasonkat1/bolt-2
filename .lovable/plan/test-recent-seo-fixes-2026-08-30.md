# Test Recent SEO Fixes

Verify the latest on-page SEO work (Retatrutide deepening + low-CTR metadata rewrites) shipped correctly.

## What gets tested

1. **Build & typecheck**
   - `npm run build` (also regenerates prerendered HTML snapshots)
   - TypeScript check passes with no errors

2. **Product SEO audit**
   - `node scripts/product-seo-audit.mjs` — all 34 product routes must pass (HTTP 200, unique title/description, Product schema, valid canonicals)

3. **Retatrutide page content (`/buy/retatrutide`)**
   - Prerendered HTML contains the new title "Where to Buy Retatrutide — 10mg $150 | 99.5% HPLC + COA"
   - Comparison table rows (10mg/30mg cost-per-mg, shipping, support) present
   - Reconstitution/dosing research section present
   - New FAQs (where to buy, vendor verification, vial value) in page + FAQ schema
   - `/peptides/retatrutide` still canonicalizes/redirects to `/buy/retatrutide`

4. **Blog internal links**
   - Retatrutide-related blog posts render "Where to Buy Retatrutide" / "Best Place to Buy Retatrutide Online" anchor links

5. **Low-CTR metadata rewrites**
   - `/about` — new title/description served in prerendered HTML
   - `/research-peptides-for-sale` — "Research Peptides for Sale — 40+ In Stock from $50"
   - `/thymosin-alpha-1-research-peptide` — price-led 10mg title
   - `/buy/ara-290` — new title/H1/keywords

6. **SEO regression test**
   - `node scripts/seo-regression-test.mjs` — sitemap URLs all have unique titles, single canonicals, single H1s, real body copy

## Technical details

- Verification is read-only: build + audit scripts + grepping `dist/` output
- No source edits unless a check fails; any failure gets reported with the exact file/line before fixing
- Optionally spot-check the live preview with a headless browser for rendered head tags

## Deliverable

A pass/fail report per item above. If anything fails, I fix it and re-run the failing checks only.
