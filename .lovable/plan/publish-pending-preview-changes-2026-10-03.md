# Publish pending preview changes

## What goes live

- **Signed-in checkout fix** — orders are saved before emails send, so no more "order failed" after emails went out (prevents duplicate resubmissions).
- **HGH $800** everywhere (was $700 live).
- **Tirzepatide 30mg $300** (was $275 live).
- **$5 price drop** on all products except HGH, the Reconstitution kit ($37.99), and BA Water ($25) — e.g. BPC-157 $60, Retatrutide/Tirzepatide 10mg $120, Epithalon 10mg $50.
- Also included (already in preview): cold-pack wording removal.

## What does NOT change

- No URL, title, meta description, canonical, sitemap, or redirect changes — nothing that would restart Google's reassessment.
- Checkout, payments, promo rules (20OFF, one code per order), and email flow behave as already verified in preview.

## Steps

1. Check security scan status for unresolved critical findings.
2. Publish the project.
3. Confirm the publish request was accepted and report the live URL.

## Verification after publish

- Spot-check the live site: HGH page shows $800, Tirzepatide 30mg shows $300, BPC-157 shows $60.
- The daily noon test order (cron) will confirm live checkout + emails on its next run.
