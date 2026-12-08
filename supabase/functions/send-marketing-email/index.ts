// Marketing / list email — sent from the verified aminofuellabs.com sender.
// Never used for transactional mail, and transactional mail never uses this path.
// Admin-only. Enforces one-click unsubscribe headers, a visible unsubscribe link,
// the business mailing address, and suppression of unsubscribed/bounced recipients.

import { z } from "npm:zod@3.23.8";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";
import { BUSINESS_ADDRESS, sendMail } from "../_shared/mailer.ts";

const SITE = "https://www.aminofuellabs.com";

const getCorsHeaders = (origin: string | null) => ({
  "Access-Control-Allow-Origin": origin ?? SITE,
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
});

const schema = z.object({
  subject: z.string().trim().min(3).max(150),
  bodyHtml: z.string().trim().min(10).max(200_000),
  recipients: z.array(z.string().trim().email().max(255)).min(1).max(500),
});

function getAdmin() {
  const url = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  return url && key ? createClient(url, key) : null;
}

function wrap(bodyHtml: string, unsubscribeUrl: string): string {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"/></head>
<body style="margin:0;background:#f4f6f8;font-family:Arial,Helvetica,sans-serif;color:#111">
  <div style="max-width:620px;margin:0 auto;padding:24px">
    <div style="background:#fff;border:1px solid #e5e7eb;border-radius:10px;padding:24px">
      ${bodyHtml}
      <hr style="border:0;border-top:1px solid #e5e7eb;margin:24px 0"/>
      <p style="font-size:12px;color:#6b7280;margin:0">
        You are receiving this because you opted in to Amino Fuel Labs research updates.<br/>
        <a href="${unsubscribeUrl}" style="color:#6b7280">Unsubscribe from these emails</a><br/>
        ${BUSINESS_ADDRESS}
      </p>
    </div>
  </div>
</body></html>`;
}

Deno.serve(async (req: Request): Promise<Response> => {
  const cors = getCorsHeaders(req.headers.get("origin"));
  const json = (b: unknown, status = 200) =>
    new Response(JSON.stringify(b), {
      status,
      headers: { "Content-Type": "application/json", ...cors },
    });

  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const db = getAdmin();
  if (!db) return json({ error: "Service unavailable" }, 500);

  // Admin-only.
  const auth = req.headers.get("authorization") ?? "";
  const token = auth.toLowerCase().startsWith("bearer ") ? auth.slice(7).trim() : "";
  const { data: userData } = token ? await db.auth.getUser(token) : { data: null };
  const userId = userData?.user?.id;
  if (!userId) return json({ error: "Unauthorized" }, 401);
  const { data: isAdmin } = await db.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (!isAdmin) return json({ error: "Forbidden" }, 403);

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "Invalid request" }, 400);

  const results: Array<{ email: string; status: string }> = [];
  for (const email of parsed.data.recipients) {
    const address = email.toLowerCase();
    const unsubscribeUrl = `${SITE}/unsubscribe?email=${encodeURIComponent(address)}`;
    const result = await sendMail({
      to: [address],
      subject: parsed.data.subject,
      html: wrap(parsed.data.bodyHtml, unsubscribeUrl),
      template: "marketing-broadcast",
      kind: "marketing",
      headers: {
        "List-Unsubscribe": `<${unsubscribeUrl}>, <mailto:unsubscribe@aminofuellabs.com>`,
        "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
      },
    });
    results.push({ email: address, status: result.status });
  }

  return json({ success: true, results });
});
