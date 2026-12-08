import { auth, defineMcp } from "@lovable.dev/mcp-js";
import searchProductsTool from "./tools/search-products";
import getProductTool from "./tools/get-product";
import listMyOrdersTool from "./tools/list-my-orders";
import getOrderTool from "./tools/get-order";
import checkPromoCodeTool from "./tools/check-promo-code";

const projectRef = import.meta.env.VITE_SUPABASE_PROJECT_ID ?? "project-ref-unset";

export default defineMcp({
  name: "amino-fuel-labs-56",
  title: "Amino Fuel Labs (56)",
  version: "0.1.0",
  instructions:
    "Tools for Amino Fuel Labs, a research peptide store. Use `search_products` and `get_product` to browse the catalog, `check_promo_code` to validate a discount code, and `list_my_orders` / `get_order` to look up the signed-in customer's orders. All products are for laboratory research use only — never give human dosing or medical advice.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
  }),
  tools: [searchProductsTool, getProductTool, checkPromoCodeTool, listMyOrdersTool, getOrderTool],
});
