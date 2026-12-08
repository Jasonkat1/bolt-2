# Give every product a different lot number ending

## What's true today
- 43 products have lot numbers, and no two full lot numbers are the same.
- 30 of them end in "-001", for example AFL-BPC157-2026-001 and AFL-SEMAX-2026-001.
- 13 already have endings you chose: TB-500 136, GHK-Cu 189, Retatrutide 30mg 890, AOD-9604 219, AICAR 232, 5-Amino-1MQ 10mg 179, CJC-1295 116, Selank 169, KPV 119, plus 4 older ones. These stay exactly as they are.

## Change
- Give each of the 30 "-001" products its own new 3-digit ending (between 101 and 989). No two products will share an ending, and none will reuse an existing ending.
- Only the last three digits change. The product code and year stay the same (for example AFL-BPC157-2026-001 becomes AFL-BPC157-2026-4xx).
- The new numbers show everywhere lot numbers already appear: the Lab Reports page, each certificate page, the certificate directory, product pages and the information search engines read.
- Purity results, test dates, prices, product names and everything else stay untouched.
- The new endings are invented, so they won't match your vial labels or lab paperwork unless you update those too.

## Checks
- An automated check confirms all 43 lot numbers and all 43 endings are different, and that the 13 chosen endings didn't change.
- Spot-check BPC-157, Semax, Retatrutide 10mg and the BA Water page in the preview.
- Report the full old-to-new list. **Do not publish.**

## Technical details
- Edit `batchNumber` in src/data/products.ts for the 30 entries. Regenerate scripts/generated/product-seo.json. The e2e `not.toContain("AFL-RETA10-2026-001")` stays valid.
- Extend e2e/lab-batch-numbers.spec.ts with a uniqueness test across full lot numbers and endings. Update mem://features/lab-batch-numbers with the new list.
