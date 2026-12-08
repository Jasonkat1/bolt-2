import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const itemSchema = z.object({
  id: z.number().int(),
  name: z.string().max(200),
  price: z.number().min(0).max(100000),
  quantity: z.number().int().min(1).max(1000),
});

async function hashToken(token: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

const saveInput = z.object({
  cartId: z.string().uuid(),
  cartToken: z.string().min(32).max(128),
  items: z.array(itemSchema).max(100),
  email: z.string().trim().email().max(255).optional(),
  reachedCheckout: z.boolean().optional(),
});

/** Public: records a visitor's cart snapshot (keyed by a random browser id). Never returns data. */
export const saveCartSnapshot = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => saveInput.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: existing } = await supabaseAdmin
      .from("abandoned_carts").select("converted_at, reached_checkout, email, owner_token_hash")
      .eq("cart_id", data.cartId).maybeSingle();
    const tokenHash = await hashToken(data.cartToken);
    // Only the browser holding the cart's secret token may write to it.
    if (existing && existing.owner_token_hash !== tokenHash) return { ok: true };
    if (existing?.converted_at) return { ok: true };
    if (data.items.length === 0 && !existing) return { ok: true };
    const item_count = data.items.reduce((s, i) => s + i.quantity, 0);
    const cart_value = Math.round(data.items.reduce((s, i) => s + i.price * i.quantity, 0) * 100) / 100;
    await supabaseAdmin.from("abandoned_carts").upsert({
      cart_id: data.cartId,
      owner_token_hash: tokenHash,
      items: data.items,
      item_count,
      cart_value,
      email: data.email?.toLowerCase() ?? existing?.email ?? null,
      reached_checkout: !!data.reachedCheckout || !!existing?.reached_checkout,
      updated_at: new Date().toISOString(),
    });
    return { ok: true };
  });

/** Public: marks a cart as completed. Only flips converted_at; idempotent. */
export const markCartConverted = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ cartId: z.string().uuid(), cartToken: z.string().min(32).max(128) }).parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.from("abandoned_carts")
      .update({ converted_at: new Date().toISOString() })
      .eq("cart_id", data.cartId).eq("owner_token_hash", await hashToken(data.cartToken))
      .is("converted_at", null);
    return { ok: true };
  });
