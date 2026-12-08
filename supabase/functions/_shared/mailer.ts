// Single outbound mailer for Amino Fuel Labs.
// Every website-generated email goes through this module — no other file may
// call the email provider directly.
//
// Sending identity:
//   From:       Amino Fuel Labs <info@aminofuellabs.com>
//   Reply-To:   info@aminofuellabs.com  (person-to-person Microsoft 365 mailbox)
//   Return-Path: provider-authenticated (Resend sets this on the verified subdomain)
//
// Sends are BLOCKED until aminofuellabs.com reports "verified" (DKIM aligned)
// in Resend.

import { createClient } from "npm:@supabase/supabase-js@2.57.2";
import { runDeliverabilityChecklist } from "./deliverability.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

export const SENDING_DOMAIN = "aminofuellabs.com";
export const MARKETING_DOMAIN = "aminofuellabs.com";
export const TRANSACTIONAL_FROM = `Amino Fuel Labs Orders <orders@${SENDING_DOMAIN}>`;
export const MARKETING_FROM = `Amino Fuel Labs <news@${MARKETING_DOMAIN}>`;
export const REPLY_TO = "info@aminofuellabs.com";
export const BUSINESS_ADDRESS =
  "Amino Fuel Labs, 1201 N Orange St, Suite 7160, Wilmington, DE 19801, USA";

export type MailKind = "transactional" | "marketing";

export interface SendMailInput {
  to: string[];
  subject: string;
  html: string;
  text?: string;
  template: string;
  idempotencyKey?: string;
  kind?: MailKind;
  /** Overrides the default Reply-To (e.g. reply straight to a lead). */
  replyTo?: string;
  headers?: Record<string, string>;
  attachments?: Array<{ filename: string; content: string }>;
}

export interface SendMailResult {
  ok: boolean;
  messageId?: string;
  status: string;
  error?: string;
}

let admin: ReturnType<typeof createClient> | null = null;
function getAdmin() {
  if (admin) return admin;
  const url = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key) return null;
  admin = createClient(url, key);
  return admin;
}

// RFC 8058 one-click unsubscribe. Gmail/Yahoo require an https List-Unsubscribe
// URL (plus List-Unsubscribe-Post) on bulk mail — without it, marketing mail is
// far more likely to land in spam. Token = HMAC(secret, email).
let unsubSecretCache: { value: string; at: number } | null = null;
async function getUnsubscribeSecret(): Promise<string | null> {
  if (unsubSecretCache && Date.now() - unsubSecretCache.at < 5 * 60_000) {
    return unsubSecretCache.value;
  }
  const db = getAdmin();
  if (!db) return null;
  const { data } = await db
    .from("internal_config")
    .select("value")
    .eq("key", "unsubscribe_secret")
    .maybeSingle();
  const value = (data?.value as string) ?? null;
  if (value) unsubSecretCache = { value, at: Date.now() };
  return value;
}

async function hmacHex(secret: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function marketingHeaders(recipient: string): Promise<Record<string, string>> {
  const headers: Record<string, string> = {
    Precedence: "bulk",
    "List-Unsubscribe": `<mailto:unsubscribe@${SENDING_DOMAIN}?subject=unsubscribe>`,
  };
  const secret = await getUnsubscribeSecret();
  const base = Deno.env.get("SUPABASE_URL");
  if (secret && base) {
    const email = recipient.toLowerCase();
    const token = await hmacHex(secret, email);
    const https = `${base}/functions/v1/unsubscribe?email=${encodeURIComponent(email)}&token=${token}`;
    headers["List-Unsubscribe"] = `<${https}>, ${headers["List-Unsubscribe"]}`;
    headers["List-Unsubscribe-Post"] = "List-Unsubscribe=One-Click";
  }
  return headers;
}

/** Very small HTML -> plain text fallback so every email ships both parts. */
export function htmlToText(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<\/(p|div|tr|h[1-6]|li)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

// ---------------------------------------------------------------------------
// Domain verification gate (SPF + DKIM must pass in Resend before we send)
// ---------------------------------------------------------------------------
const verifyCache = new Map<string, { ok: boolean; checkedAt: number }>();
const VERIFY_TTL_MS = 10 * 60 * 1000;

/**
 * Fallback gate written by the `mail-dns-verify` function: it flips to "true"
 * only after SPF, DKIM and DMARC all PASS in live DNS, and back to "false" on
 * any regression.
 */
async function isDnsGateOpen(): Promise<boolean> {
  const db = getAdmin();
  if (!db) return false;
  const { data, error } = await db
    .from("internal_config")
    .select("value")
    .eq("key", "mail_sending_enabled")
    .maybeSingle();
  if (error) {
    console.error("[mailer] sending gate lookup failed", error.message);
    return false;
  }
  return data?.value === "true";
}

/**
 * Live DNS is the authority on whether we may send. A send-only provider key
 * cannot read /domains (Resend answers 401 "restricted to only send emails"),
 * so the provider lookup is treated as an optional extra signal — never as a
 * reason to drop mail.
 */
async function isDnsAuthenticated(domain: string): Promise<boolean> {
  const report = await runDeliverabilityChecklist(domain);
  return !report.blocking;
}

export async function isDomainVerified(domain: string): Promise<boolean> {
  if (!RESEND_API_KEY) return false;
  const cached = verifyCache.get(domain);
  if (cached && Date.now() - cached.checkedAt < VERIFY_TTL_MS) return cached.ok;

  // Primary gate: SPF/DKIM/DMARC as they actually resolve in public DNS.
  const dnsOk = await isDnsAuthenticated(domain);
  if (dnsOk) {
    verifyCache.set(domain, { ok: true, checkedAt: Date.now() });
    return true;
  }

  // DNS says the domain is not authenticated. Allow an explicit operator
  // override, then fall back to the provider's own verdict if the key can
  // read it.
  if (Deno.env.get("MAIL_SENDING_ENABLED") === "true" || (await isDnsGateOpen())) {
    verifyCache.set(domain, { ok: true, checkedAt: Date.now() });
    return true;
  }

  const mgmtKey = Deno.env.get("RESEND_MANAGEMENT_API_KEY") ?? RESEND_API_KEY;
  try {
    const res = await fetch("https://api.resend.com/domains", {
      headers: { Authorization: `Bearer ${mgmtKey}` },
    });
    if (res.ok) {
      const body = await res.json();
      const list: Array<{ name: string; status: string }> = body?.data ?? [];
      const ok = list.find((d) => d.name === domain)?.status === "verified";
      verifyCache.set(domain, { ok, checkedAt: Date.now() });
      return ok;
    }
    // 401/403 = send-only key. No extra signal available; DNS already said no.
  } catch (e) {
    console.error("[mailer] domain verification error", (e as Error).message);
  }

  console.error(`[mailer] sending blocked: ${domain} failed live DNS authentication`);
  verifyCache.set(domain, { ok: false, checkedAt: Date.now() });
  return false;
}


// ---------------------------------------------------------------------------
// Idempotency + suppression + logging
// ---------------------------------------------------------------------------
async function claimIdempotency(key: string): Promise<boolean> {
  const db = getAdmin();
  if (!db) return true;
  const { error } = await db.from("email_idempotency").insert({ idempotency_key: key });
  if (error) {
    if ((error as { code?: string }).code === "23505") return false; // already sent
    console.error("[mailer] idempotency insert error", error.message);
  }
  return true;
}

async function isSuppressed(email: string): Promise<boolean> {
  const db = getAdmin();
  if (!db) return false;
  const { data } = await db
    .from("email_suppressions")
    .select("email")
    .eq("email", email.toLowerCase())
    .maybeSingle();
  return !!data;
}

async function logSend(row: Record<string, unknown>) {
  const db = getAdmin();
  if (!db) return;
  const { error } = await db.from("email_send_log").insert(row);
  if (error) console.error("[mailer] log insert error", error.message);
}

// ---------------------------------------------------------------------------
// Send
// ---------------------------------------------------------------------------
export async function sendMail(input: SendMailInput): Promise<SendMailResult> {
  const kind: MailKind = input.kind ?? "transactional";
  const domain = kind === "marketing" ? MARKETING_DOMAIN : SENDING_DOMAIN;
  const from = kind === "marketing" ? MARKETING_FROM : TRANSACTIONAL_FROM;
  const recipients = input.to.map((t) => t.trim().toLowerCase()).filter(Boolean);

  if (!RESEND_API_KEY) {
    console.error("[mailer] RESEND_API_KEY missing");
    return { ok: false, status: "not_configured", error: "Email service unavailable" };
  }
  if (recipients.length === 0) {
    return { ok: false, status: "no_recipient", error: "No recipient" };
  }

  if (!(await isDomainVerified(domain))) {
    await logSend({
      template: input.template,
      recipient: recipients[0],
      status: "blocked_domain_unverified",
      kind,
      error_message: `${domain} not verified in provider`,
    });
    return {
      ok: false,
      status: "blocked_domain_unverified",
      error: "Email sending domain is not verified yet",
    };
  }

  // Deliverability checklist: SPF / DKIM / DMARC must be live in DNS before an
  // order confirmation goes out. DKIM failure blocks the send; SPF/DMARC/MX
  // issues are flagged in the logs so they can be fixed before reputation slips.
  const dns = await runDeliverabilityChecklist(domain);
  if (dns.blocking) {
    await logSend({
      template: input.template,
      recipient: recipients[0],
      status: "blocked_dns_misconfigured",
      kind,
      error_message: dns.blockers.join(" | ").slice(0, 500),
    });
    return {
      ok: false,
      status: "blocked_dns_misconfigured",
      error: "Email authentication (SPF/DKIM/DMARC) is not correctly configured",
    };
  }
  if (dns.warnings.length) {
    console.warn(
      `[mailer] deliverability warnings for ${input.template}: ${dns.warnings.join(" | ")}`,
    );
  }



  if (input.idempotencyKey && !(await claimIdempotency(input.idempotencyKey))) {
    console.log(`[mailer] duplicate suppressed for key ${input.idempotencyKey}`);
    return { ok: true, status: "duplicate_skipped" };
  }

  // Never mail unsubscribed / hard-bounced / complained recipients — repeated
  // sends to bad addresses are the fastest way into Gmail's spam folder.
  const deliverable: string[] = [];
  for (const r of recipients) {
    if (await isSuppressed(r)) {
      await logSend({ template: input.template, recipient: r, status: "suppressed", kind });
      continue;
    }
    deliverable.push(r);
  }
  if (deliverable.length === 0) return { ok: true, status: "suppressed" };

  const text = input.text?.trim() || htmlToText(input.html);

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from,
        to: deliverable,
        reply_to: input.replyTo?.trim() || REPLY_TO,
        subject: input.subject,
        html: input.html,
        text,
        // Transactional mail deliberately carries no bulk, automation, tracking,
        // or synthetic classification headers. Marketing mail retains the
        // standards-based unsubscribe route required for that stream.
        headers: {
          // One-click https unsubscribe only works per-recipient; marketing
          // sends in this app are always single-recipient.
          ...(kind === "marketing" ? await marketingHeaders(deliverable[0]) : {}),
          ...input.headers,
        },

        attachments: input.attachments,
      }),
    });

    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      // Log the provider's error payload (Resend returns {name, message} —
      // it never contains our API key) so 422s are diagnosable.
      const providerMsg = typeof body?.message === "string" ? body.message.slice(0, 300) : "";
      console.error(`[mailer] provider error ${res.status} for ${input.template}: ${providerMsg || "no detail"}`);
      await logSend({
        template: input.template,
        recipient: deliverable[0],
        status: "failed",
        kind,
        error_message: `provider_status_${res.status}${providerMsg ? `: ${providerMsg.slice(0, 120)}` : ""}`,
      });
      return { ok: false, status: "failed", error: "Email could not be sent" };
    }

    const messageId: string | undefined = body?.id;
    await logSend({
      template: input.template,
      recipient: deliverable[0],
      status: "sent",
      kind,
      provider_message_id: messageId ?? null,
    });
    console.log(`[mailer] sent ${input.template} id=${messageId ?? "unknown"}`);
    return { ok: true, messageId, status: "sent" };
  } catch (e) {
    console.error("[mailer] send exception", (e as Error).message);
    await logSend({
      template: input.template,
      recipient: deliverable[0],
      status: "failed",
      kind,
      error_message: "network_error",
    });
    return { ok: false, status: "failed", error: "Email could not be sent" };
  }
}
