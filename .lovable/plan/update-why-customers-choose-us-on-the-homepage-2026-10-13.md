# Update "Why Customers Choose Us" on the Homepage

## Change
In `src/components/Hero.tsx`, update the "Why Customers Choose Us" copy to exactly the owner-approved version. This removes the second paragraph ("Explore Retatrutide, Tirzepatide, NAD+, BPC-157, TB-500, GHK-Cu, Tesamorelin, MOTS-C, and more. From familiar peptides to new interests..."). The other three paragraphs stay as-is:

1. "At Amino Fuel Labs, transparency comes standard..." (unchanged)
2. REMOVED — the "Explore Retatrutide..." paragraph
3. "Great service should be just as reliable..." (unchanged)
4. "Clear answers. Responsive support. A straightforward experience..." (unchanged)

Styling, layout, position, and everything else on the homepage are untouched. No other pages change.

## Why it's safe
- Text-only edit in one file; no routing, pricing, or backend involved.
- Removing product-name mentions only affects the homepage's visible copy, not SEO tags or canonicals.

## Verification
- Check the build log for a clean build.
- Screenshot the homepage "Why Customers Choose Us" block to confirm the new three-paragraph copy renders correctly.
