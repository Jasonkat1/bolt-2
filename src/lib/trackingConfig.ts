// ============================================================================
// ONE-SWITCH UNINSTALL for the Stape / server-side GTM (Meta pixel + CAPI)
// tracking.
//
// Set TRACKING_ENABLED to false and the entire tracking layer is off:
//   - the GTM container script is not loaded on any page
//   - the noscript iframe and the preconnect hint are not rendered
//   - no ecommerce events (view_item, add_to_cart, purchase, ...) are pushed
//
// Nothing else in the site depends on this. No other file needs to change.
// ============================================================================

export const TRACKING_ENABLED = false;

export const GTM_ID = "GTM-PPD83DMJ";
export const SGTM_URL = "https://bhs.aminofuellabs.com";
