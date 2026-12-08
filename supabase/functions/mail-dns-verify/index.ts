// Server-side SPF/DKIM/DMARC checker for the sending subdomains.
//
// GET  ?domain=...            -> report only (no state change)
// POST ?domain=...            -> report + flips the sending gate
//                                (internal_config.mail_sending_enabled)
//
// Auth: admin JWT, or `Authorization: Bearer <HEALTH_CHECK_SECRET>` so it can
// run unattended on a schedule. The gate only turns ON when SPF, DKIM and
// DMARC all PASS; any regression turns it back OFF automatically.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";
import {
  MARKETING_DOMAIN,
  SENDING_DOMAIN,
  SENDING_FLAG_KEY,
  verifyDomainDns,
} from "../_shared/dns-verify.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
const CRON_SECRET = Deno.env.get("HEALTH_CHECK_SECRET") ?? "";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body, null, 2), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const admin = createClient(SUPABASE_URL, SERVICE_ROLE, { auth: { persistSession: false } });

async function isAuthorized(req: Request): Promise<boolean> {
  const auth = req.headers.get("authorization") ?? "";
  const token = auth.toLowerCase().startsWith("bearer ") ? auth.slice(7).trim() : "";
  if (!token) return false;
  if (CRON_SECRET && token === CRON_SECRET) return true;

  const user = createClient(SUPABASE_URL, ANON, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false },
  });
  const { data: u } = await user.auth.getUser();
  if (!u?.user) return false;
  const { data: ok } = await user.rpc("has_role", { _user_id: u.user.id, _role: "admin" });
  return !!ok;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  if (!(await isAuthorized(req))) return json({ error: "Unauthorized" }, 401);

  const url = new URL(req.url);
  const domain = url.searchParams.get("domain") ?? SENDING_DOMAIN;
  if (![SENDING_DOMAIN, MARKETING_DOMAIN].includes(domain)) {
    return json({ error: "Unsupported domain" }, 400);
  }

  const report = await verifyDomainDns(domain);
  console.log(
    `[mail-dns-verify] ${domain} ${report.pass ? "PASS" : "FAIL"} — ` +
      report.checks.map((c) => `${c.name}:${c.pass ? "PASS" : "FAIL"}`).join(" "),
  );

  // GET is read-only.
  if (req.method !== "POST") return json({ ...report, gateUpdated: false });

  // The gate only governs the transactional sending domain.
  if (domain !== SENDING_DOMAIN) return json({ ...report, gateUpdated: false });

  const value = report.pass ? "true" : "false";
  const { error } = await admin
    .from("internal_config")
    .upsert({ key: SENDING_FLAG_KEY, value, updated_at: new Date().toISOString() }, {
      onConflict: "key",
    });
  if (error) {
    console.error("[mail-dns-verify] gate update failed:", error.message);
    return json({ ...report, gateUpdated: false, error: "Could not update sending gate" }, 500);
  }

  console.log(`[mail-dns-verify] sending gate set to ${value}`);
  return json({ ...report, gateUpdated: true, sendingEnabled: report.pass });
});
