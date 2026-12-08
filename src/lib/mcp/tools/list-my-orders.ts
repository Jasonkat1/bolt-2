import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "list_my_orders",
  title: "List my orders",
  description:
    "List the signed-in customer's Amino Fuel Labs orders with status, totals, promo code and order number.",
  inputSchema: {
    limit: z.number().int().min(1).max(50).default(10).describe("Maximum number of orders to return."),
    status: z.string().trim().max(40).optional().describe("Optional status filter, e.g. 'pending' or 'shipped'."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ limit, status }, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text", text: "Not authenticated." }], isError: true };
    }
    const supabase = supabaseForUser(ctx);
    let q = supabase
      .from("orders")
      .select("id,order_number,status,subtotal,discount_amount,promo_code,shipping_cost,tax,total,created_at")
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
      .limit(limit ?? 10);
    if (status) q = q.eq("status", status);

    const { data, error } = await q;
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    if (!data?.length) return { content: [{ type: "text", text: "No orders found for your account." }] };

    const lines = data.map(
      (o) =>
        `${o.order_number} · ${o.status} · $${o.total}${o.promo_code ? ` (promo ${o.promo_code}, -$${o.discount_amount})` : ""} · ${new Date(
          o.created_at,
        ).toISOString().slice(0, 10)}`,
    );
    return { content: [{ type: "text", text: lines.join("\n") }], structuredContent: { orders: data } };
  },
});
