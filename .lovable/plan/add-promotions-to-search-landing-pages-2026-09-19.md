# Add promotions to search landing pages

## Scope
- Add the existing daily discount banner and FIRST20 first-time buyer popup to canonical product pages, editorial buy pages, SEO keyword landing pages, and research category landing pages.
- Reuse the existing dismissal keys, email capture, and code-copy behavior so a dismissed promotion stays dismissed during the visit.
- Keep crawlers free of popup UI and preserve all page text, metadata, structured data, prices, cart behavior, and checkout behavior.

## Implementation
- Create one small shared search-landing promotion component that controls banner visibility, popup eligibility, and header/content spacing.
- Integrate it into the four existing search landing layouts without changing their SEO content.
- Keep the popup lazy-loaded so it does not slow initial rendering.

## Validation
- Check a product page, an editorial buy page, a keyword landing page, and a category page on mobile and desktop.
- Verify banner dismissal, popup close/code-copy behavior, header spacing, variant selection, and Add to Cart.
- Run the project’s existing automated checks. Keep the result unpublished.
