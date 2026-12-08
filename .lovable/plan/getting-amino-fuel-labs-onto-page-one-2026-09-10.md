# Getting Amino Fuel Labs onto page one

## What the search data says

Live Semrush (US market) plus a check of your own pages:

- You rank for ~603 search terms and are estimated at ~181 visits a month. American Peptides, one of the leaders, ranks for ~6,176 terms. Their advantage is not a better site — it is 14,363 links from other sites versus your 311, and far more product pages that each answer one buying question.
- The terms already close to page one are the fastest wins: "buy retatrutide peptide" (~1,300 searches/mo, position 14, and Google rates this one *very easy* to win), "buy hgh online" (~880, position 12), "where to buy hgh" (~1,000, position 16), "semaglutide peptide" (~2,400, position 17), "peptide peptides" (~14,800, position 25).
- Google is still showing your **old** addresses for these terms (`/peptides/retatrutide`, `/retatrutide-research-peptide`, `/peptides/hgh`). Those already forward correctly to the new pages, so the ranking strength is being handed over — but two old Retatrutide pages competed for the same term for months, which is why neither reached page one.
- Your strongest page today is the peptide information page, not a product page. Buyers land on an explainer instead of something they can order.

## What I will build

**1. Rebuild the Retatrutide page as the best answer on the internet for that search.**
Buying-focused opening section, purity and COA documentation front and centre, strengths and prices in a clear table, a "what buyers ask before ordering" question block, and links out to the matching lab report. This is the single highest-value page on the site right now.

**2. Same treatment for HGH and Semaglutide.**
Three terms each point at these pages from positions 12–17. They need the same depth the Retatrutide page gets.

**3. Add the buying-guide pages the leaders rank with and we do not have.**
Original, research-use-only articles built from our own catalogue and documents:
- How to check a peptide COA before you order
- Retatrutide vs Tirzepatide vs Semaglutide (research comparison)
- What "third-party tested" actually means
- A US shipping and handling reference page

Each links into the matching product pages, which is how ranking strength flows through a site.

**4. Turn the peptide information page into a hub.**
It is your best-ranking page and currently a dead end. It gets clear links to the catalogue, the top compounds, and the lab reports.

**5. Fix the leftovers from the old page layout.**
Confirm every old address forwards once (never twice), resubmit the sitemap, and ping the search engines so the new pages replace the old ones faster.

## What I cannot do for you

Rankings depend heavily on other websites linking to you, and that is the gap the data actually shows. I will not invent reviews, ratings, testing claims, or certifications to close it. Nothing on the site will promise a ranking position.

Everything stays inside the current design, products, prices, cart and checkout.

## Technical notes

- New and rewritten content lives in the existing data modules (`src/data/buyLandingPages.ts`, `productLandingRegistry.ts`, the `blog*.ts` set) and renders through the existing server-rendered routes, so page speed is unaffected.
- New articles get FAQ and Article structured data via the existing SSR head helpers; no new metadata plumbing.
- Every claim is sourced from the product database, an uploaded COA, or `src/data/verifiedClaims.ts`.
- Sitemap regenerated with `scripts/generate-sitemap.ts`; `scripts/seo-audit.mjs` must pass before I finish.
