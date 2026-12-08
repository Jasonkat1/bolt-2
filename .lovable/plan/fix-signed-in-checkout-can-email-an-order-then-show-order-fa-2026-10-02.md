# Fix: signed-in checkout can email an order, then show "order failed"

## The problem
For signed-in shoppers, checkout sends the receipt + store copy first, and only then saves the order. If saving fails (e.g. a promo code the server rejects, like FIRST20 for a repeat buyer), the shopper sees "Something went wrong" with a full cart — but both emails already went out. They resubmit and the store gets the same order twice.

## The fix (checkout page only)
Swap the order of the two steps for signed-in shoppers:

1. **Save the order first.** If it fails, show the error and stop — no emails are sent, so a retry is safe. Where the server gives a clear reason (e.g. "FIRST20 is valid for first-time customers only"), show that reason instead of the generic message.
2. **Then send the emails.** If the email fails after the order was saved, still no confirmation screen (your rule), but the message says: "Your order was received, but we couldn't send the confirmation email. Please don't resubmit — contact support." The cart is cleared so it can't be sent twice.

Guest checkout is unchanged (it has no separate save step).

## Verify
- Run a guest test order: "ORDER RECEIVED!" and both emails sent.
- Signed-in order with a rejected promo code: clear error shown, no emails logged.
- Mark the Project monitoring finding as fixed. Preview only, no publish.

## Technical details
- `src/pages/Checkout.tsx` `handleSubmitOrder`: move the `createOrder` block above the `send-transactional-email` invoke; track `orderSaved` flag so the catch picks the right toast and calls `clearCart()` when the order was saved.
- `src/hooks/useCustomerData.ts` `createOrder`: surface the edge function's `error` text (currently returns null) so checkout can display it.
