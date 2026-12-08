# Deny FIRST20 for Repeat Buyers

## Implementation
- Check first-order eligibility when `FIRST20` is entered on checkout, using the signed-in customer and checkout email where available.
- If prior completed order history exists, keep the code unapplied and show a clear “first-time buyers only” message in the promo-code area.
- Preserve the existing server-side enforcement as the final security check.

## Verification
- Test that an eligible first-time customer can still apply `FIRST20`.
- Test that a repeat buyer sees the denial in the field and receives no discount.
- Run the relevant TypeScript validation.

## Technical details
- Reuse the existing cart promo result state and checkout email data; avoid storing eligibility decisions in browser storage.