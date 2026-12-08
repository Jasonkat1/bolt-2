# Product return-policy and price-validity update

## Goal
Make the customer-facing return terms and Google product-listing data agree: unopened items may be returned within 30 days, and every priced offer includes a stable price-validity date.

## Changes
- Update the sitewide return-policy source to allow returns for unopened items within 30 days.
- Add that same policy to every product and variant offer in the existing Product/ProductGroup structured data, linking to the published refund-policy page.
- Keep the existing shipping, prices, availability, product grouping, canonicals, reviews, and single Product JSON-LD block unchanged.
- Update the visible refund-policy page, its search description, and the Terms page so they do not contradict checkout or Google’s product listing.
- Retain explicit `priceValidUntil` on every offer and add validation that each product offer carries both price validity and return-policy details.

## Technical details
- Reuse `buildReturnPolicySchema()` from the commerce-policy source rather than duplicating policy objects.
- Use Google-supported `MerchantReturnFiniteReturnWindow`, `merchantReturnDays: 30`, `ReturnByMail`, and the published `/refund-policy` link.
- Run product SEO validation, catalog validation, type checks, and inspect a rendered single-variant and multi-variant product page for one Product block with complete Offer fields.

## Not included
- No pricing, inventory, checkout calculations, URLs, canonicals, tracking, or publishing changes.
