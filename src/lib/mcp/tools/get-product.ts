import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseAnon } from "../supabase";

export default defineTool({
  name: "get_product",
  title: "Get product details",
  description:
    "Get full detail for one research peptide: description, research overview, applications, purity, molecular data, price and COA link.",
  inputSchema: {
    slug: z.string().trim().max(120).optional().describe("Landing page slug, e.g. 'retatrutide'."),
    name: z.string().trim().max(120).optional().describe("Product name, used when no slug is given."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ slug, name }) => {
    if (!slug && !name) {
      return { content: [{ type: "text", text: "Provide either a slug or a product name." }], isError: true };
    }
    const supabase = supabaseAnon();
    let q = supabase
      .from("products")
      .select(
        "id,name,category,price,purity,in_stock,form,description,research_overview,applications,benefits,molecular_formula,molecular_weight,coa_url,landing_page_slug",
      )
      .limit(1);
    q = slug ? q.eq("landing_page_slug", slug) : q.ilike("name", `%${name}%`);

    const { data, error } = await q.maybeSingle();
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    if (!data) return { content: [{ type: "text", text: "No matching product found." }], isError: true };

    return {
      content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
      structuredContent: { product: data },
    };
  },
});
