# Address cleanup check (using the redirect setup you already have)

The URL consolidation file didn't come through, so this plan works from the site's own redirect setup. If you send the file later, I'll compare it against this map before changing anything.

## What I'll do (preview only)

1. **Build the full address map**: every public product page and content page (articles, research library, landing pages, lab reports, policy pages) at its current address on www.aminofuellabs.com, plus every known old address for it. Old addresses come only from the existing redirect lists. Slugs are never guessed, and nothing gets moved between /buy/ and /peptides/.
2. **Check for clashes**: compare the site's redirects with the hosting layer. The plain domain (aminofuellabs.com) currently sends visitors to www with a temporary redirect, and only Lovable support can change that. Look for chains, loops, and duplicate rules.
3. **Check every address in preview**:
   - Old addresses go straight to the matching page with a permanent (301) redirect, in one step.
   - Final pages answer 200, with no loops.
   - Each page has exactly one correct canonical tag.
   - Internal links and sitemap entries use those same canonical addresses.
   - Checkout and payments work, tracking parameters (?utm=…) carry through redirects, and made-up addresses show a real 404.
4. **Fix only problems the checks confirm.** A known one: the "Products related to this article" box on blog articles only accepts old /buy/ addresses, so it may show nothing on BPC-157, GHK-Cu and MOTS-C articles.
5. **Report back**: the full address map, pass/fail results with anything I couldn't check marked UNVERIFIED, the changed files, and the preview. Nothing gets published until you approve.

## Kept exactly as it is
Titles, descriptions, H1s, canonicals, sitemap URLs, prices, cart, checkout, payments, tracking, and design. /buy/ aliases keep answering 200 and point Google to /peptides/.

## Technical details
- Sources: src/data/productRedirects.ts, canonicalRedirects.ts, productLinks.ts, productLandingRegistry.ts, $slug.tsx STATIC_ALIASES, the legacy routes (product/products/peptides/buy), and public/sitemap.xml.
- Checks: curl against localhost with redirects off, to read the status, Location and canonical for every mapped address. Extend scripts/validate-canonical-map.ts to cover content pages too.
- Article box fix: BlogBuyLinks resolves /peptides/ canonicals through productCanonicalPath.
- Outputs: /mnt/documents/url-map-2026-10-03.csv and the verification report.
