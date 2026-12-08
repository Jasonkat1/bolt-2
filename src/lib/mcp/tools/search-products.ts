import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseAnon } from "../supabase";

export default defineTool({
  name: "search_products",
  title: "Search research peptides",
  description:
    "Search the Amino Fuel Labs research peptide catalog by name, category, or keyword. Returns name, strength, price, purity and stock status.",
  inputSchema: {
    query: z.string().trim().max(120).optional().describe("Free-text search on product name (e.g. 'retatrutide')."),
    category: z.string().trim().max(80).optional().describe("Filter by product category."),
    limit: z.number().int().min(1).max(50).default(20).describe("Maximum number of products to return."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ query, category, limit }) => {
    const supabase = supabaseAnon();
    let q = supabase
      .from("products")
      .select("id,name,category,price,purity,in_stock,form,landing_page_slug,description")
      .order("name", { ascending: true })
      .limit(limit ?? 20);
    if (query) q = q.ilike("name", `%${query}%`);
    if (category) q = q.ilike("category", `%${category}%`);

    const { data, error } = await q;
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    if (!data?.length) return { content: [{ type: "text", text: "No products matched that search." }] };

    const lines = data.map(
      (p) =>
        `${p.name} — $${p.price} · ${p.purity ?? "n/a"} purity · ${p.in_stock === false ? "OUT OF STOCK" : "in stock"}${
          p.landing_page_slug ? ` · https://www.aminofuellabs.com/buy/${p.landing_page_slug}` : ""
        }`,
    );
    return {
      content: [{ type: "text", text: lines.join("\n") }],
      structuredContent: { products: data },
    };
  },
});
