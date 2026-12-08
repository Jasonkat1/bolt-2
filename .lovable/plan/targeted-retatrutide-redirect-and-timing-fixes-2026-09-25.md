# Targeted Retatrutide, redirect, and timing fixes

## Scope
- Preserve the current Lab Reports and COA page appearance exactly.
- Preserve product titles, descriptions, headings, canonicals, sitemap, robots rules, schema, pricing, variants, cart, checkout, payments, analytics, image loading, and caching behavior.
- Keep all work in preview; do not publish.

## Changes
1. **Retatrutide variant documentation**
   - Add one shared read-only resolver that matches the selected Retatrutide variant ID to its existing catalog record and verified lot fields.
   - Feed the existing product-page lab-testing values, specifications, and COA links from that resolved variant during server rendering and client-side variant selection.
   - Keep the current lab-report layout and certificate pages visually unchanged.
   - If a selected variant lacks verified documentation, show the required “Lot documentation awaiting verification.” fallback rather than borrowing another variant’s data.

2. **Apex redirect verification**
   - Confirm whether the current source-level 301 handler receives apex-domain requests.
   - Add automated coverage for `/`, a product path, a comparison path, and a variant/tracking query, proving one-hop permanent redirects preserve path and query values.
   - Do not add a competing redirect if the live 302 occurs before application code; report that hosting-layer limitation instead.

3. **Public request timing**
   - Add `Server-Timing` only to anonymous public HTML/sitemap responses, measuring the controllable request stages already present in the server pipeline.
   - Exclude cart, checkout, account, admin, API, payment, and personalized/session routes.
   - Preserve response bodies, streaming, cache headers, and all page behavior.
   - Make no performance optimization unless measured traces identify a repeated or slow operation.

## Validation
- Compare initial HTML and hydrated variant changes for `/peptides/retatrutide?variant=13`.
- Confirm the 30mg price, SKU, cart item, lot, purity, date, and `/coa/13` reference remain internally consistent.
- Confirm the Lab Reports and COA views have no visual/source presentation changes.
- Run redirect tests, canonical validation, SEO checks, type checking, build, and a preview navigation/add-to-cart smoke test without ordering.
- Review the final diff and report exact files, before/after evidence, test results, remaining evidence gaps, and rollback steps.
