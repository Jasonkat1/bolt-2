import { createClient } from "npm:@supabase/supabase-js@2.57.2";
import { sendMail } from "../_shared/mailer.ts";

// Daily reminder processor. Triggered by pg_cron; sends one email per due,
// unsent reminder and marks it sent so it is not re-sent.

const corsHeaders: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const headerSecret = req.headers.get("x-cron-secret")?.trim() ?? "";
  const admin = createClient(SUPABASE_URL, SERVICE);

  // Authenticate against the cron secret stored in internal_config.
  const { data: cfg, error: cfgErr } = await admin
    .from("internal_config")
    .select("value")
    .eq("key", "reminder_cron_secret")
    .maybeSingle();
  if (cfgErr || !cfg?.value || cfg.value !== headerSecret) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const now = new Date().toISOString();

  // Fetch due, unsent reminders.
  const { data: reminders, error: fetchErr } = await admin
    .from("reminders")
    .select("id, type, due_at, payload")
    .lte("due_at", now)
    .is("sent_at", null);

  if (fetchErr) {
    console.error("[process-reminders] fetch error", fetchErr.message);
    return new Response(JSON.stringify({ error: fetchErr.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const sent: string[] = [];
  const failed: string[] = [];

  for (const r of reminders ?? []) {
    const payload = (r.payload ?? {}) as Record<string, string>;
    const to = payload.to || "info@aminofuellabs.com";
    const subject = payload.subject || `Amino Fuel Labs reminder: ${r.type}`;
    const note = payload.note || `Reminder type: ${r.type}`;
    const html = `
      <div style="font-family:Arial,sans-serif;max-width:640px;margin:auto;padding:24px;color:#111">
        <h2 style="margin:0 0 12px;color:#0f172a">Amino Fuel Labs — ${subject}</h2>
        <p style="font-size:16px;line-height:1.5">${note}</p>
        <p style="margin-top:24px;color:#64748b;font-size:13px">
          Scheduled reminder created ${new Date(r.due_at).toLocaleString("en-US", { timeZone: "America/New_York" })} ET
        </p>
      </div>`;

    const result = await sendMail({
      to: [to],
      subject,
      html,
      template: `reminder_${r.type}`,
      idempotencyKey: `reminder-${r.id}`,
      kind: "transactional",
    });

    if (result.ok) {
      const { error: updErr } = await admin
        .from("reminders")
        .update({ sent_at: now })
        .eq("id", r.id);
      if (updErr) {
        console.error(`[process-reminders] failed to mark ${r.id} sent`, updErr.message);
        failed.push(r.id);
      } else {
        sent.push(r.id);
      }
    } else {
      console.error(`[process-reminders] send failed for ${r.id}`, result.error);
      failed.push(r.id);
    }
  }

  return new Response(
    JSON.stringify({
      processedAt: now,
      dueCount: reminders?.length ?? 0,
      sent,
      failed,
    }),
    { headers: { ...corsHeaders, "Content-Type": "application/json" } },
  );
});
