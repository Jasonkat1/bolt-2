# Retatrutide audit and small fix plan (read-only so far)

## 1. Google Search Console data (property https://www.aminofuellabs.com/)

### Page totals (each address listed separately)
| Address | Aug 1–28 clicks / impressions / CTR / position | Sep 26–Oct 23 clicks / impressions / CTR / position |
|---|---|---|
| /peptides/retatrutide | 149 / 6,149 / 2.42% / 23.1 | 221 / 11,843 / 1.87% / 17.5 |
| /buy/retatrutide (old address) | no row returned (no data) | 1 / 10 / 10% / 36.0 |
| /retatrutide-research-peptide (old address) | 6 / 314 / 1.91% / 6.7 | 0 / 7 / 0% / 12.1 |
| Old addresses combined | 6 / 314 | 1 / 17 |

### Top 15 searches, /peptides/retatrutide only (exact match), Sep 26–Oct 23
| Search | Clicks | Impr. | CTR | Pos. |
|---|---|---|---|---|
| amino labs retatrutide | 10 | 62 | 16.1% | 2.3 |
| amino retatrutide | 8 | 54 | 14.8% | 4.9 |
| retatrutide peptide | 7 | 232 | 3.0% | 37.8 |
| retatrutide 30mg buy online | 6 | 81 | 7.4% | 14.2 |
| retatrutide for sale 30mg | 6 | 60 | 10.0% | 7.8 |
| amino labs reta | 5 | 72 | 6.9% | 1.7 |
| retatrutide amino labs | 5 | 14 | 35.7% | 1.0 |
| retatrutide amino | 4 | 26 | 15.4% | 5.4 |
| retatrutide for sale | 4 | 398 | 1.0% | 18.4 |
| aminolabs reta | 3 | 22 | 13.6% | 2.6 |
| bioamino labs retatrutide | 3 | 48 | 6.3% | 8.1 |
| research peptides retatrutide | 3 | 23 | 13.0% | 25.6 |
| retatrutide 30mg | 3 | 57 | 5.3% | 19.8 |
| iron aminos retatrutide | 2 | 4 | 50% | 1.0 |
| reta amino labs | 2 | 4 | 50% | 2.0 |

### Top 15 searches, same page, Aug 1–28
| Search | Clicks | Impr. | CTR | Pos. |
|---|---|---|---|---|
| amino labs reta | 13 | 53 | 24.5% | 1.2 |
| retatrutide amino labs | 9 | 16 | 56.3% | 1.0 |
| retatrutide amino | 6 | 25 | 24.0% | 2.8 |
| amino labs retatrutide | 5 | 20 | 25.0% | 1.0 |
| amino retatrutide | 5 | 21 | 23.8% | 2.5 |
| aminolabs reta | 5 | 21 | 23.8% | 1.8 |
| reta peptide | 4 | 75 | 5.3% | 39.4 |
| retatrutide for sale | 4 | 259 | 1.5% | 22.1 |
| retatrutide peptide | 3 | 160 | 1.9% | 38.3 |
| retatrutide peptide for sale | 2 | 119 | 1.7% | 23.3 |
| alpha peptides retatrutide | 1 | 2 | 50% | 14.5 |
| amino club | 1 | 13 | 7.7% | 3.2 |
| amino labs peptides | 1 | 27 | 3.7% | 6.6 |
| amino reta | 1 | 23 | 4.3% | 3.1 |
| best place to buy retatrutide online | 1 | 36 | 2.8% | 24.0 |

Top-15 rows do not add up to page totals; Google hides rare searches.

### Google's stored record (URL Inspection read only, nothing requested)
- Status: Submitted and indexed. Google's chosen main address = the site's own: /peptides/retatrutide.
- Last crawl: 2026-10-22 21:45 UTC (mobile). This is before the Oct 27 publish, so Google has not yet seen the new copy.
- Rich results detected: Product snippets, Merchant listings (10/30/50mg), Breadcrumbs (item shows as "Unnamed item"), Review snippets.

### Competitors ("retatrutide for sale", Semrush US, third-party estimate)
Top 9: planetpeptidesofficial.com (#1), then echemi.com marketplace listings (7 of 9) and an Etsy label listing. Difficulty 12/100. Few dedicated vendor pages rank, so the page's position of 18 is held back by page quality and trust signals, not by strong rivals. Semrush data for other searches was not pulled.

### Not available
- No GSC rows for /buy/retatrutide in August.
- Data for Oct 24–27 is not final yet, so the Oct 27 changes cannot be measured.
- Competitor page content was not fetched.

## 2. Where things are in the code
- **FAQ assembly:** `src/data/productLandingRegistry.ts` 329–404 (`buildFaqs`: four standard questions at 340–360, including the COA answer with `${purity}` at 348–350; duplicates removed by exact question text only at 362–386). Inputs merged at 560–564 (buy-page FAQs, landing config FAQs, extra questions). Retatrutide extra triple-agonist question at 317–322. Price fixes: `src/data/repairCommerceFaqs.ts` 28–60+. Purity choice at registry line 429 (`cfg.purity ?? product.hplcPurity`). Retatrutide editorial FAQs: `src/data/buyLandingPages.ts` 142–215 (purity Q at 147, storage "4–6 weeks" at 208, second purity Q at 211; also 4–6 weeks in `dosingResearch` line 137).
- **Selected-strength lot/COA display:** `src/pages/BuyProductLandingPage.tsx` 175 (`selectedCoaUrl`) and 722–745 (purity, lot, test date cards); data from `src/data/productVariantDocumentation.ts` 23–40; pricing/COA block in `src/components/seo/ProductValueAndCoa.tsx` 104–189.
- **Research sources:** no citation list on the product page (no PubMed/DOI/NEJM links found in code or live HTML). The trial claims are in `buyLandingPages.ts` line ~120 (`researchSummary`) and the catalog description in `src/data/products.ts` 559/598.
- **Shipping copy:** `buyLandingPages.ts` 89–91 (`commonShippingBlock`), shown at `BuyProductLandingPage.tsx` 784–790; also "same-day before 2:00 PM ET" in `ProductValueAndCoa.tsx` 184–185 and the "Where can I buy in the USA" FAQ.
- **Lot data:** 10mg lot AFL-RETA10-2026-981, 99.52% (products.ts 568–570); 30mg AFL-RETA30-2026-890, 99.54% (603–605).

## 3. Problems confirmed on the live page
1. **Wrong purity for all lots:** "Each Retatrutide lot ships with ... 99.52% purity" (FAQ and FAQ data) and the release sentence. 99.52% belongs to the 10mg lot only; 30mg is 99.54%.
2. **Repeated questions:** "What purity is your Retatrutide?", "What purity is your Retatrutide, and where is the COA?" and the standard "Does Retatrutide include a COA?" all answer the same thing. "Why is it called a triple agonist" repeats "Is Retatrutide a peptide?", "What is Retatrutide (LY3437943)?" and "GLP-1 or GLP-3?".
3. **Storage conflict:** page says use within "roughly 4–6 weeks"; /coa/12 shows "Reconstituted Stability (4 °C): 28 days" (COAPage.tsx 580, the same for every certificate, so it is not evidence from a lot test either).
4. **Reviews (flag only, nothing changed):** visible reviews include "Down 25lbs in 3 months, appetite is quiet" and "dosing on the insulin syringe was simple to track". These are personal-use claims on a research-only page.
5. **Certificate:** /coa pages are certificates drawn by Amino Fuel Labs, naming Janoshik Analytical (COAPage.tsx 608–609). There is no link to the lab's original report or a lab verification code. Not fixable without the original reports from you.

## 4. Proposed small change (preview first, publish only with your approval)
- Make the standard COA question and release sentence say each strength has its own lot and purity, e.g. "10mg lot 99.52%, 30mg lot 99.54%; 50mg see its certificate", taken from catalog values, or with no number at all if a strength has no verified value.
- Remove the two repeated Retatrutide purity questions (buyLandingPages.ts 147 and 211) and the extra triple-agonist question (registry 317–322) from the page and its FAQ data.
- Change "roughly 4–6 weeks" to "28 days" in the storage FAQ and the related copy (buyLandingPages.ts 137, 208, and the 30/50mg water FAQ) to match the certificate. Alternative: remove the time limit entirely. Please choose.
- No change to the address, title, description, prices, product data, reviews, pricing table, 30mg section or guide links.
- Add one test: the Retatrutide FAQ no longer says one purity for all lots, and the storage time matches the certificate.

## Waiting on you
- Original lab reports or verification codes, if you want certificates to link to them.
- Whether to keep or hide the personal-use reviews (left unchanged under the review policy).
- Optional, later: a short sources list with links to the published trial. It would need checked citations, so it is not in this patch.
