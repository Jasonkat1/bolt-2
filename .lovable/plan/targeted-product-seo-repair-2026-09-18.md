# Targeted product SEO repair

## Scope
- Correct only the three stale cost FAQs for Retatrutide, Tirzepatide, and MOTS-C using the existing variant labels and prices.
- Correct the Retatrutide 10mg-versus-30mg comparison using those same values.
- Remove only the duplicated word in the seven `Third-party third-party` phrases.
- Show the selected catalog variant’s physical form on multi-strength product pages while preserving single-strength behavior.
- Preserve titles, meta descriptions, H1s, canonicals, keyword lists, product data, tracking, cart, checkout, and all unrelated copy.

## Implementation
- Add a small data helper that updates only the named FAQ questions and leaves every other FAQ unchanged.
- Apply that helper after the existing FAQ builder so visible FAQ content and FAQ structured data share one source.
- Read the selected variant’s existing catalog form in the technical specifications.
- Do not add keywords or product descriptions.

## Validation
- Run the existing product SEO, category, catalog, type, and production-build checks.
- Inspect Retatrutide, Tirzepatide, MOTS-C, 5-Amino-1MQ, and Epithalon in desktop and mobile preview.
- Verify FAQ text matches JSON-LD, each multi-strength selector updates physical form, and prices/Add to Cart remain unchanged.
- Report the exact diff and results. Do not publish.
