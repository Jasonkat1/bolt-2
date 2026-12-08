import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";

const reviewInput = z.object({
  email: z.string().trim().email().max(255),
  reviewer_name: z.string().trim().min(1).max(100),
  product_name: z.string().trim().min(1).max(100),
  rating: z.number().int().min(1).max(5),
  review_text: z.string().trim().min(1).max(1000),
});

/**
 * Returns the verified email of the caller when a valid Supabase session token
 * is present on the request. A client-supplied email is never trusted as proof
 * of identity.
 */
async function verifiedSessionEmail(): Promise<string | null> {
  try {
    const request = getRequest();
    const authHeader = request?.headers?.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) return null;
    const token = authHeader.slice("Bearer ".length).trim();
    if (token.split(".").length !== 3) return null;

    const SUPABASE_URL = process.env["SUPABASE_URL"];
    const SUPABASE_PUBLISHABLE_KEY = process.env["SUPABASE_PUBLISHABLE_KEY"];
    if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) return null;

    const { createClient } = await import("@supabase/supabase-js");
    const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data?.user?.email) return null;
    return data.user.email.toLowerCase();
  } catch {
    return null;
  }
}

export const submitReviewWithEmail = createServerFn({ method: "POST" })
  .inputValidator((data) => reviewInput.parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    // Only a verified session email is trusted. An email typed into the form is
    // an unproven claim, so it can never produce a published review.
    const sessionEmail = await verifiedSessionEmail();
    if (!sessionEmail) {
      return { ok: false as const, reason: "sign_in_required" as const };
    }
    const email = sessionEmail;
    const emailOwnershipProven = true;

    // The email must correspond to an actual order:
    // 1) guest/one-off checkouts recorded in checkout_customers
    // 2) signed-in customers with a completed order (profiles -> orders)
    const { data: checkoutMatch } = await supabaseAdmin
      .from("checkout_customers")
      .select("id")
      .ilike("email", email)
      .limit(1);

    let verified = (checkoutMatch?.length ?? 0) > 0;

    if (!verified) {
      const { data: profile } = await supabaseAdmin
        .from("profiles")
        .select("user_id")
        .ilike("email", email)
        .limit(1)
        .maybeSingle();

      if (profile) {
        const { count } = await supabaseAdmin
          .from("orders")
          .select("id", { count: "exact", head: true })
          .eq("user_id", profile.user_id)
          .neq("status", "pending")
          .neq("status", "cancelled")
          .is("deleted_at", null);
        verified = (count ?? 0) > 0;
      }
    }

    if (!verified) {
      return { ok: false as const, reason: "no_order" as const };
    }

    // Reviews are never auto-published. Even a signed-in customer's review goes
    // through moderation, mirroring the RLS policy on the reviews table.
    const { error } = await supabaseAdmin.from("reviews").insert({
      user_id: null,
      reviewer_name: data.reviewer_name,
      product_name: data.product_name,
      rating: data.rating,
      review_text: data.review_text,
      is_approved: false,
    });

    if (error) throw error;
    return { ok: true as const, pending: true as const, emailOwnershipProven };
  });
