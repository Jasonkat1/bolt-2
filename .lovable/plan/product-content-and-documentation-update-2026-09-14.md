# Product Content and Documentation Update

## Scope

Update the existing BPC-157, GHK-Cu, and MOTS-C product pages, `/quality-testing`, supporting articles, product FAQs, and relevant category introductions without changing product IDs, pricing, stock, checkout behavior, Retatrutide/HGH content, meta descriptions, or canonicals.

## Product-page changes

- Replace the overlapping introductory copy on BPC-157, GHK-Cu, and MOTS-C with the supplied research-use-only wording.
- Add contextual reading links in the existing documentation/research areas:
  - BPC-157 → COA guide and `/learn/bpc-157`, while retaining clearly differentiated TB-500 and GHK-Cu links.
  - GHK-Cu → the collagen/fibroblast article.
  - MOTS-C → the cellular-stress article.
- Keep all product details sourced from the catalog.
- Make variant-dependent details update together: selected vial size, price, availability, package contents, cost per mg, and the selected variant’s COA link.
- Add the purity-versus-net-content FAQ to active product pages where missing, and render its article link visibly while keeping the FAQ schema answer synchronized.

## Testing and supporting content

- Merge the supplied document-evaluation explanation into `/quality-testing` and link it to the purity-versus-content article.
- Add contextual product links inside the material-review paragraphs of the BPC-157 reference, GHK-Cu article, and MOTS-C article.
- Make MOTS-C the primary relevant product in its own article’s related-product area instead of the current unrelated recommendation.
- Improve existing category introductions only where needed, explaining the category and linking to products already assigned to it; no keyword blocks or unrelated recommendations.

## Documentation safeguards

- Current source audit found no original uploaded reports/specifications for these products in the repository. GHK-Cu currently conflicts between 99.5% editorial copy and 99.6%/99.62% catalog values; the implementation will not choose between them without evidence.
- FOXO4-DRI currently appears as “FOX04-DRI” in the product record, URL, and lot identifier but “FOXO4-DRI” in descriptive content. Because no original supplier specification is available in the repository, naming standardization will remain pending unless another verified source is available during implementation.
- Compare GHK-Cu displayed purity values with the original current-lot evidence available in the project. If the report does not establish one value, preserve the existing metadata and report the conflict rather than guessing.
- Verify FOXO4-DRI against an original lab report and supplier specification. Standardize display and internal-link text only if both support the identity; otherwise leave IDs, URL, lot data, reports, and order history unchanged and mark it pending.

## Validation

- Run the existing product SEO validation, TypeScript checks, and relevant SEO regression checks.
- Verify the three product pages and `/quality-testing` in desktop and mobile preview.
- Exercise MOTS-C variant selection and confirm price, cost per mg, package contents, availability, cart payload, and COA destination stay aligned.
- Confirm contextual links resolve, FAQ text matches FAQ structured data, and titles/descriptions/canonicals remain unchanged.
- Provide a preview and a concise change/conflict report. Do not publish.

## Technical details

- Extend the existing product registry and reusable product-page sections rather than adding duplicate sections.
- Keep FAQ content in the shared registry used by both visible FAQ rendering and route-head JSON-LD.
- Use the existing product and variant records as the single source for commerce values and COA IDs.
