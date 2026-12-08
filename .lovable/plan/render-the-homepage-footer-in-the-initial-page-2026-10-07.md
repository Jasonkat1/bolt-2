# Render the homepage footer in the initial page

## What's true today
- The live homepage HTML (fetched today as Googlebot) has **no footer**. The footer only appears in the browser after a visitor scrolls near the bottom.
- That means the initial page has no links to /blog or to the 8 research categories. /peptides/hgh and /peptides/retatrutide appear only once (from the product grid).
- Your patch hasn't been applied yet, and it doesn't conflict with newer work. The footer was made scroll-loaded during the recent homepage speed change.

## Change (one file, exactly your patch)
In the homepage file:
- Load the existing Footer normally instead of waiting for a scroll.
- Remove the scroll-detection code that was only used by the footer.
- Keep the wrapper so the browser can still skip drawing the footer until it's near the screen.

No changes to the footer's content, URLs, metadata, the sitemap or any other page.

## Verification (before reporting)
1. Production build and the project's existing validation scripts pass.
2. Fetch the homepage with JavaScript off: exactly one footer, containing links to /peptides/hgh, /peptides/retatrutide, /blog and all 8 /research-peptides/ category pages.
3. Load the page at mobile size (375px) with JavaScript on. Scroll to the bottom and confirm a single footer that looks correct, with a screenshot.
4. Compare mobile load before and after on the local production build: homepage HTML size, first-load JavaScript size and lab-measured load timings. These are lab numbers, not real-visitor (field) data. The expected cost is about 13 KB of extra code on first load.
5. Report the results. **Do not publish.**

## Technical details
- File: src/pages/Index.tsx. Static `import { Footer } from "@/components/Footer"`. Delete the `lazyChunk` Footer, `footerRef` and `showFooter`. Render `<Footer />` directly inside the content-visibility wrapper.
- The `/contact` route's scroll-to-`#contact` behaviour keeps working, because the footer is now always present.
- Rollback is restoring the three removed blocks.
