import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";

const PROMOS: Record<string, { percent: number; note: string }> = {
  FUEL10: { percent: 10, note: "10% off the order subtotal." },
  FIRST20: { percent: 20, note: "20% off the order subtotal — first-time buyers only. Excludes HGH." },
  AK20: { percent: 20, note: "20% off the order subtotal. Excludes HGH." },
  JMK15: { percent: 15, note: "15% off the order subtotal." },
  "20OFF": { percent: 20, note: "20% off the order subtotal. Excludes HGH." },
  "30OFF": { percent: 30, note: "30% off the order subtotal. Excludes HGH." },
  
  HEALTH10: { percent: 10, note: "10% off the order subtotal." },
  HEALTH15: { percent: 15, note: "15% off the order subtotal." },
  GLP60: { percent: 60, note: "Bulk discount — Retatrutide/Tirzepatide orders above $10,000 only." },
  BULK50: { percent: 50, note: "Bulk discount — non-GLP peptide orders above $10,000 only." },
};

export default defineTool({
  name: "check_promo_code",
  title: "Check a promo code",
  description:
    "Check whether an Amino Fuel Labs promo code is valid and what discount it applies. Promo codes do not stack",
  inputSchema: {
    code: z.string().trim().min(1).max(40).describe("Promo code to check, e.g. 'FUEL10'."),
    subtotal: z.number().min(0).optional().describe("Optional order subtotal in USD to preview the discount."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ code, subtotal }) => {
    const key = code.toUpperCase();
    const promo = PROMOS[key];
    if (!promo) {
      return { content: [{ type: "text", text: `${key} is not an active promo code.` }] };
    }
    const discount = subtotal != null ? Number(((subtotal * promo.percent) / 100).toFixed(2)) : undefined;
    const preview =
      discount != null ? ` On a $${subtotal} subtotal that is $${discount} off (applied before shipping and tax).` : "";
    return {
      content: [{ type: "text", text: `${key} is active: ${promo.note}${preview}` }],
      structuredContent: { code: key, percent: promo.percent, discount, stacking: false },
    };
  },
});
