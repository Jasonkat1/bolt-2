# Homepage load-speed optimization

## Goal
Reduce the homepage’s mobile loading and main-thread delay without changing its design, products, cart, checkout, navigation, or SEO content.

## Changes
- Split page-specific code so large product, blog, SEO, and checkout data are not downloaded with the homepage’s initial JavaScript.
- Remove avoidable sitewide startup work where it is safe, while preserving cart state and route behavior.
- Simplify the homepage’s delayed-section scheduling so it performs less work during initial hydration and retains stable spacing.
- Keep the age check, header, headline, cart access, analytics, and all visible homepage behavior intact.

## Verification
- Compare production-style client bundle sizes before and after the patch.
- Test the homepage and cart path in a browser at desktop and mobile sizes.
- Check for console errors, layout overflow, and successful navigation to products, cart, and checkout.
