import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "get_order",
  title: "Get order detail",
  description:
    "Get one of the signed-in customer's orders by order number, including the line items, pricing breakdown and status.",
  inputSchema: {
    order_number: z.string().trim().min(1).max(60).describe("The order number, e.g. 'AFL-1042'."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ order_number }, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text", text: "Not authenticated." }], isError: true };
    }
    const supabase = supabaseForUser(ctx);
    const { data, error } = await supabase
      .from("orders")
      .select(
        "id,order_number,status,subtotal,discount_amount,promo_code,shipping_cost,tax,total,notes,created_at,order_items(product_name,quantity,unit_price,total_price)",
      )
      .eq("order_number", order_number)
      .is("deleted_at", null)
      .maybeSingle();

    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    if (!data) {
      return { content: [{ type: "text", text: `No order ${order_number} found on your account.` }], isError: true };
    }
    return {
      content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
      structuredContent: { order: data },
    };
  },
});
