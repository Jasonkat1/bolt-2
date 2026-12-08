// The ONE public entry point for every website-generated email.
// Frontend code never talks to the email provider — it invokes this function.
//
// Templates: order-confirmation | payment-confirmation | shipping-confirmation
//            | contact-acknowledgment | account-email
//
// Guarantees: input validation, origin allowlist, per-IP + per-recipient rate
// limiting, idempotency keys, HTML + plain text, Reply-To info@aminofuellabs.com,
// provider message-id logging, no payment data logged, safe generic errors.

import { z } from "npm:zod@3.23.8";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";
import { ALLOWED_ORIGINS, getCorsHeaders, getClientIp, isRateLimited } from "./order/security.ts";
import { handleOrderEmail } from "./order/handler.ts";
import { TEMPLATES } from "../_shared/email-templates/index.ts";
import { sendMail } from "../_shared/mailer.ts";
import { runDeliverabilityChecklist } from "../_shared/deliverability.ts";

const INTERNAL_SECRET = Deno.env.get("EMAIL_INTERNAL_SECRET");
const RECIPIENT_HOURLY_LIMIT = 10;

const attachmentSchema = z
  .object({
    filename: z.string().max(255),
    content: z.string().max(8_000_000),
  })
  .optional();

const bodySchema = z.object({
  templateName: z.enum([
    "order-confirmation",
    "payment-confirmation",
    "shipping-confirmation",
    "contact-acknowledgment",
    "account-email",
  ]),
  recipientEmail: z.string().trim().email().max(255).optional(),
  idempotencyKey: z.string().trim().min(6).max(160).optional(),
  templateData: z.record(z.unknown()).default({}),
  notifyTeam: z.boolean().optional(),
  attachment: attachmentSchema,
});

// Strip anything that looks like payment data before it can be rendered/logged.
const FORBIDDEN_KEYS = /card|cvv|cvc|pan|iban|routing|account_number|ssn|secret|token|password/i;
function sanitize(data: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(data)) {
    if (FORBIDDEN_KEYS.test(k)) continue;
    if (k === "actionUrl") {
      const s = String(v);
      if (!/^https:\/\//i.test(s)) continue;
      out[k] = s.slice(0, 2000);
      continue;
    }
    if (typeof v === "string") out[k] = v.slice(0, 4000);
    else if (typeof v === "number" || typeof v === "boolean") out[k] = v;
    else if (v && typeof v === "object") out[k] = JSON.parse(JSON.stringify(v));
  }
  return out;
}

function getAdmin() {
  const url = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  return url && key ? createClient(url, key) : null;
}

async function recipientOverLimit(email: string): Promise<boolean> {
  const db = getAdmin();
  if (!db) return false;
  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { count, error } = await db
    .from("email_send_log")
    .select("id", { count: "exact", head: true })
    .eq("recipient", email.toLowerCase())
    .gte("created_at", since);
  if (error) return false;
  return (count ?? 0) >= RECIPIENT_HOURLY_LIMIT;
}

type AuthLevel = "internal" | "user" | "anon" | null;

interface CallerIdentity {
  level: AuthLevel;
  /** Verified email of the signed-in caller (never from the request body). */
  email: string | null;
}

/**
 * Classify the caller: internal server event (secret / service role), a
 * verified signed-in user, an anonymous visitor holding the public key, or
 * nobody. Anonymous callers are restricted to the two flows a signed-out
 * visitor legitimately needs; everything else requires "user" or "internal".
 */
async function authLevel(req: Request): Promise<CallerIdentity | null> {
  const internal = req.headers.get("x-internal-secret");
  if (INTERNAL_SECRET && internal && internal === INTERNAL_SECRET) {
    return { level: "internal", email: null };
  }

  const auth = req.headers.get("authorization") ?? "";
  const token = auth.toLowerCase().startsWith("bearer ") ? auth.slice(7).trim() : "";
  // Guest checkout is intentionally public. Some browser/client versions send
  // no bearer credential, while newer publishable-key clients repeat the
  // public `apikey` value as the bearer token. Both forms remain restricted by
  // the allowed-origin, rate-limit, and template allowlist checks below.
  if (!token) return { level: "anon", email: null };
  if (token === Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")) {
    return { level: "internal", email: null };
  }

  const apiKey = req.headers.get("apikey")?.trim() ?? "";
  if (apiKey && token === apiKey) return { level: "anon", email: null };

  // An anonymous checkout visitor presents the project's public key, which is
  // accepted only behind the origin + rate limits and only for guest flows.
  if (token === Deno.env.get("SUPABASE_ANON_KEY")) return { level: "anon", email: null };
  // Never trust decoded claims: verify the token signature with Supabase Auth.
  const db = getAdmin();
  if (!db) return null;
  const { data, error } = await db.auth.getUser(token);
  if (error || !data?.user) return null;
  if (data.user.is_anonymous) return { level: "anon", email: null };
  return { level: "user", email: data.user.email?.toLowerCase() ?? null };
}

/**
 * Privileged setup actions (domain provisioning / deliverability checks).
 * Requires a cryptographically verified admin session, or the internal secret
 * for unattended server runs. The public anon/publishable key is never enough.
 */
async function isAdmin(req: Request): Promise<boolean> {
  const internal = req.headers.get("x-internal-secret");
  if (INTERNAL_SECRET && internal && internal === INTERNAL_SECRET) return true;

  const auth = req.headers.get("authorization") ?? "";
  const token = auth.toLowerCase().startsWith("bearer ") ? auth.slice(7).trim() : "";
  if (!token) return false;

  const url = Deno.env.get("SUPABASE_URL");
  const anon = Deno.env.get("SUPABASE_ANON_KEY");
  if (!url || !anon) return false;
  // Reject the public key itself and any non-JWT credential outright.
  if (token === anon || token === Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")) return false;

  const userClient = createClient(url, anon, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false },
  });
  const { data: u } = await userClient.auth.getUser();
  if (!u?.user) return false;
  const { data: ok } = await userClient.rpc("has_role", {
    _user_id: u.user.id,
    _role: "admin",
  });
  return ok === true;
}

Deno.serve(async (req: Request): Promise<Response> => {
  const origin = req.headers.get("origin");
  const cors = getCorsHeaders(origin);
  const json = (b: unknown, status = 200) =>
    new Response(JSON.stringify(b), {
      status,
      headers: { "Content-Type": "application/json", ...cors },
    });

  if (req.method === "OPTIONS") return new Response(null, { headers: cors });

  // Setup helper: report (and provision, if missing) the authenticated sending
  // subdomains plus the DNS records the provider requires. Returns public DNS
  // data only — never the API key.
  if (req.method === "GET" && new URL(req.url).searchParams.get("action") === "domain-status") {
    if (!(await isAdmin(req))) return json({ error: "Unauthorized" }, 401);
    const key = Deno.env.get("RESEND_MANAGEMENT_API_KEY") ?? Deno.env.get("RESEND_API_KEY");
    if (!key) return json({ error: "Email service not configured" }, 500);
    const headers = { Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
    const listRes = await fetch("https://api.resend.com/domains", { headers });
    const list = await listRes.json().catch(() => ({}));
    const existing: Array<{ id: string; name: string; status: string }> = list?.data ?? [];
    const wanted = ["aminofuellabs.com"];
    const out: unknown[] = [];
    for (const name of wanted) {
      let entry = existing.find((d) => d.name === name);
      if (!entry) {
        const created = await fetch("https://api.resend.com/domains", {
          method: "POST",
          headers,
          body: JSON.stringify({ name, region: "us-east-1" }),
        });
        const createdBody = await created.json().catch(() => ({}));
        if (!created.ok) {
          out.push({
            name,
            status: "unavailable",
            providerStatus: created.status,
            providerMessage: createdBody?.message ?? createdBody?.error ?? null,
          });
          continue;
        }
        entry = createdBody;
      }
      if (!entry?.id) {
        out.push({ name, status: "unavailable", listStatus: listRes.status });
        continue;
      }
      const detail = await fetch(`https://api.resend.com/domains/${entry.id}`, { headers });
      const d = await detail.json().catch(() => ({}));
      out.push({ name, status: d?.status ?? entry.status, records: d?.records ?? [] });
    }
    return json({ domains: out });
  }

  // Read-only deliverability checklist: live SPF / DKIM / DMARC verdicts for
  // the sending domain, so misconfiguration can be spotted before a send.
  if (
    req.method === "GET" &&
    new URL(req.url).searchParams.get("action") === "deliverability-check"
  ) {
    if (!(await isAdmin(req))) return json({ error: "Unauthorized" }, 401);
    const force = new URL(req.url).searchParams.get("force") === "true";
    const report = await runDeliverabilityChecklist("aminofuellabs.com", { force });
    return json(report, report.blocking ? 503 : 200);
  }

  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);



  const isServerEvent =
    !!INTERNAL_SECRET && req.headers.get("x-internal-secret") === INTERNAL_SECRET;
  if (!isServerEvent && (!origin || !ALLOWED_ORIGINS.has(origin))) {
    return json({ error: "Forbidden" }, 403);
  }
  if (isRateLimited(getClientIp(req))) return json({ error: "Too many requests" }, 429);
  const caller = await authLevel(req);
  if (!caller) return json({ error: "Unauthorized" }, 401);
  const { level, email: callerEmail } = caller;

  let raw: unknown;
  try {
    raw = await req.clone().json();
  } catch {
    return json({ error: "Invalid request" }, 400);
  }

  const parsed = bodySchema.safeParse(raw);
  if (!parsed.success) {
    return json({ error: "Invalid request", code: "VALIDATION_FAILED" }, 400);
  }
  const { templateName, recipientEmail, idempotencyKey, attachment } = parsed.data;
  const data = sanitize(parsed.data.templateData);

  // Anonymous callers (public key) may only trigger the two flows a signed-out
  // visitor legitimately needs: order confirmations (authoritative server-side
  // pricing pipeline) and contact-form submissions. Payment/shipping
  // confirmations and account emails require a signed-in user or server event.
  if (
    level === "anon" &&
    templateName !== "order-confirmation" &&
    templateName !== "contact-acknowledgment"
  ) {
    return json({ error: "Unauthorized" }, 401);
  }

  // Contact-form submissions never send branded mail to the address typed into
  // the form — that would let strangers receive our emails unsolicited. The
  // submission is always forwarded to the team inbox instead.
  const isContactSubmission = templateName === "contact-acknowledgment";
  const notifyTeam = parsed.data.notifyTeam || isContactSubmission;

  // A signed-in user may only receive account/payment/shipping email at their
  // own verified address; internal server events may address anyone.
  // Order confirmations are exempt: they go to the checkout's shipping email
  // plus the team inbox via the server-side pricing pipeline.
  if (
    !isContactSubmission &&
    templateName !== "order-confirmation" &&
    level === "user" &&
    (!callerEmail || recipientEmail?.toLowerCase() !== callerEmail)
  ) {
    return json({ error: "Unauthorized" }, 401);
  }

  try {
    // Order confirmations keep the authoritative server-side pricing pipeline.
    if (templateName === "order-confirmation") {
      return await handleOrderEmail(req);
    }

    if (!recipientEmail) return json({ error: "Invalid request" }, 400);
    if (await recipientOverLimit(recipientEmail)) {
      return json({ error: "Too many requests" }, 429);
    }

    let result: { ok: boolean; status?: string; messageId?: string; error?: string } = {
      ok: true,
    };
    if (!isContactSubmission) {
      const rendered = TEMPLATES[templateName](data);
      result = await sendMail({
        to: [recipientEmail],
        subject: rendered.subject,
        html: rendered.html,
        text: rendered.text,
        template: templateName,
        idempotencyKey,
      });
    }

    if (notifyTeam) {
      // Record the lead so it appears in the weekly email-list report.
      try {
        await getAdmin()?.from("checkout_emails").insert({
          email: recipientEmail.toLowerCase(),
          marketing_opt_in: false,
          source: data.businessName ? "wholesale" : "contact-form",
        });
      } catch (err) {
        console.error("checkout_emails insert failed:", err);
      }
      const notice = TEMPLATES["internal-contact-notice"]({ ...data, email: recipientEmail });
      await sendMail({
        to: ["info@aminofuellabs.com"],
        subject: notice.subject,
        html: notice.html,
        text: notice.text,
        template: "internal-contact-notice",
        // Staff hitting "Reply" must reach the applicant, not our own inbox.
        replyTo: recipientEmail,
        idempotencyKey: idempotencyKey ? `${idempotencyKey}-internal` : undefined,
        attachments: attachment
          ? [{ filename: attachment.filename, content: attachment.content }]
          : undefined,
      });
    }

    if (!result.ok) return json({ error: result.error ?? "Email could not be sent" }, 502);
    return json({ success: true, status: result.status, messageId: result.messageId ?? null });
  } catch (e) {
    console.error("[send-transactional-email] unexpected error:", (e as Error).message);
    return json({ error: "Email could not be sent", code: "EMAIL_SEND_FAILED" }, 500);
  }
});
