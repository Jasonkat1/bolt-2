# Restore the pre-migration lab reports

## Goal
Bring back the lab-report and individual certificate presentation used immediately before the TanStack migration, without rolling back later verified catalog or SEO corrections.

## Changes
- Restore the pre-migration `/lab-reports` presentation and the individual `/coa/:productId` certificate layout from the last revision before migration.
- Keep the current product list, product IDs, images, verified lot numbers, test dates, and purity values as the data source.
- Keep the current `/lab-reports`, `/coa`, and `/coa/:productId` addresses, metadata, canonical behavior, and real 404 handling.
- Keep the searchable COA directory so no duplicate report pages are introduced.
- Preserve cart, checkout, prices, inventory, authentication, analytics, and every unrelated preview change.

## Accuracy safeguards
- Do not restore old values where a lot number or purity result was corrected after migration.
- Do not reintroduce unsupported laboratory names, chain-of-custody details, signatures, methods, or test results that are not present in the current verified product record.
- Continue showing unavailable values as unavailable rather than filling them in.

## Acceptance checks
- Compare the restored report pages visually with the pre-migration revision on desktop and mobile.
- Open representative COAs, including BPC-157, Retatrutide variants, Semax, Testagen, Vilon, MOTS-c, and FOXO4-DRI, and confirm the correct product, lot, purity, and image appear.
- Confirm unknown COA IDs still return a real not-found response.
- Run the existing catalog, product SEO, and canonical-map regression checks.
- Show the exact diff and preview result; do not publish.
