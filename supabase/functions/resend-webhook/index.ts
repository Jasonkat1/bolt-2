// Resend webhook receiver.
// - Verifies the Svix signature (Resend signs webhooks with Svix).
// - Appends delivery status rows to email_send_log (keyed by provider_message_id).
// - Writes hard bounces + spam complaints + unsubscribes to email_suppressions.
//
// Secret required: RESEND_WEBHOOK_SECRET (the "whsec_..." value shown in
// Resend -> Webhooks). No CORS is exposed: this endpoint is server-to-server.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const WEBHOOK_SECRET = Deno.env.get("RESEND_WEBHOOK_SECRET") ?? "";

const db = createClient(SUPABASE_URL, SERVICE_ROLE, {
  auth: { persistSession: false },
});

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

function b64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/** Svix signature scheme: HMAC-SHA256 over `${id}.${timestamp}.${body}`. */
async function verifySignature(
  rawBody: string,
  id: string,
  timestamp: string,
  signatureHeader: string,
): Promise<boolean> {
  if (!WEBHOOK_SECRET || !id || !timestamp || !signatureHeader) return false;

  // Reject replays / stale deliveries (5 minute tolerance).
  const ts = Number(timestamp);
  if (!Number.isFinite(ts) || Math.abs(Date.now() / 1000 - ts) > 300) return false;

  const secretBytes = WEBHOOK_SECRET.startsWith("whsec_")
    ? b64ToBytes(WEBHOOK_SECRET.slice(6))
    : new TextEncoder().encode(WEBHOOK_SECRET);

  const key = await crypto.subtle.importKey(
    "raw",
    secretBytes,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = new Uint8Array(
    await crypto.subtle.sign(
      "HMAC",
      key,
      new TextEncoder().encode(`${id}.${timestamp}.${rawBody}`),
    ),
  );

  // Header format: "v1,<sig> v1,<sig2>" — any match passes (supports rotation).
  for (const part of signatureHeader.split(" ")) {
    const [version, sig] = part.split(",");
    if (version !== "v1" || !sig) continue;
    try {
      if (timingSafeEqual(mac, b64ToBytes(sig))) return true;
    } catch {
      // malformed segment, keep checking
    }
  }
  return false;
}

type Status = "delivered" | "bounced" | "complained" | "opened" | "clicked" | "delivery_delayed" | "failed" | "sent";

const EVENT_STATUS: Record<string, Status> = {
  "email.sent": "sent",
  "email.delivered": "delivered",
  "email.delivery_delayed": "delivery_delayed",
  "email.bounced": "bounced",
  "email.complained": "complained",
  "email.opened": "opened",
  "email.clicked": "clicked",
  "email.failed": "failed",
};

// Events that must stop future sends to the recipient.
const SUPPRESSION_REASON: Record<string, string> = {
  "email.complained": "complaint",
  "contact.unsubscribed": "unsubscribed",
};

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  if (!WEBHOOK_SECRET) {
    console.error("[resend-webhook] RESEND_WEBHOOK_SECRET is not configured");
    return json({ error: "Webhook not configured" }, 500);
  }

  const rawBody = await req.text();
  const ok = await verifySignature(
    rawBody,
    req.headers.get("svix-id") ?? req.headers.get("webhook-id") ?? "",
    req.headers.get("svix-timestamp") ?? req.headers.get("webhook-timestamp") ?? "",
    req.headers.get("svix-signature") ?? req.headers.get("webhook-signature") ?? "",
  );
  if (!ok) {
    console.error("[resend-webhook] signature verification failed");
    return json({ error: "Invalid signature" }, 401);
  }

  let event: {
    type?: string;
    data?: {
      email_id?: string;
      to?: string[] | string;
      email?: string;
      subject?: string;
      tags?: Record<string, string>;
      bounce?: { type?: string; subType?: string; message?: string };
      reason?: string;
    };
  };
  try {
    event = JSON.parse(rawBody);
  } catch {
    return json({ error: "Invalid payload" }, 400);
  }

  const type = event.type ?? "";
  const data = event.data ?? {};
  const recipients = (
    Array.isArray(data.to) ? data.to : data.to ? [data.to] : data.email ? [data.email] : []
  )
    .map((r) => String(r).trim().toLowerCase())
    .filter(Boolean);

  if (recipients.length === 0) {
    console.log(`[resend-webhook] ${type}: no recipient, ignored`);
    return json({ ok: true, ignored: true });
  }

  const status = EVENT_STATUS[type];
  const messageId = data.email_id ?? null;

  // 1) Append the delivery status to the send log.
  if (status) {
    const errorMessage =
      data.bounce?.message ?? data.reason ?? (data.bounce?.subType ? `bounce:${data.bounce.subType}` : null);

    const rows = recipients.map((recipient) => ({
      template: data.tags?.template ?? "unknown",
      recipient,
      status,
      kind: data.tags?.kind ?? "transactional",
      provider_message_id: messageId,
      error_message: errorMessage,
    }));

    const { error } = await db.from("email_send_log").insert(rows);
    if (error) console.error("[resend-webhook] log insert failed:", error.message);
  } else {
    console.log(`[resend-webhook] unhandled event type: ${type}`);
  }

  // 2) Suppress on complaints, unsubscribes, and hard bounces only.
  let reason = SUPPRESSION_REASON[type];
  if (type === "email.bounced") {
    const bounceType = (data.bounce?.type ?? "").toLowerCase();
    const subType = (data.bounce?.subType ?? "").toLowerCase();
    const isHard =
      bounceType === "permanent" ||
      bounceType === "hard" ||
      subType === "suppressed" ||
      subType === "onaccountsuppressionlist" ||
      subType === "general" && bounceType === "permanent";
    if (isHard) reason = "hard_bounce";
  }

  if (reason) {
    const { error } = await db.from("email_suppressions").upsert(
      recipients.map((email) => ({ email, reason })),
      { onConflict: "email" },
    );
    if (error) console.error("[resend-webhook] suppression upsert failed:", error.message);
    else console.log(`[resend-webhook] suppressed ${recipients.length} recipient(s) (${reason})`);
  }

  return json({ ok: true });
});
