import { createClient } from "npm:@supabase/supabase-js@2.57.2";

// One-click email unsubscribe (RFC 8058).
// Marketing emails carry a signed https List-Unsubscribe URL. Gmail/Yahoo POST
// here with `List-Unsubscribe=One-Click`; users can also open the link in a
// browser (GET) and confirm with a button (same POST). A valid HMAC token is
// required so third parties cannot suppress arbitrary addresses.

const corsHeaders: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const encoder = new TextEncoder();

async function hmacHex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function getSecret(admin: ReturnType<typeof createClient>): Promise<string | null> {
  const { data } = await admin
    .from("internal_config")
    .select("value")
    .eq("key", "unsubscribe_secret")
    .maybeSingle();
  return (data?.value as string) ?? null;
}

function htmlPage(title: string, body: string, formAction?: string): Response {
  const form = formAction
    ? `<form method="POST" action="${formAction}">
         <button type="submit" style="background:#0f172a;color:#fff;border:0;padding:12px 24px;border-radius:8px;font-size:15px;cursor:pointer">Confirm unsubscribe</button>
       </form>`
    : "";
  return new Response(
    `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title></head>
     <body style="font-family:Arial,Helvetica,sans-serif;background:#f6f7f9;display:flex;justify-content:center;padding:48px 16px">
       <div style="max-width:420px;background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:32px;text-align:center">
         <h1 style="font-size:18px;color:#0f172a;margin:0 0 12px">${title}</h1>
         <p style="font-size:14px;color:#334155;line-height:1.6;margin:0 0 20px">${body}</p>
         ${form}
       </div>
     </body></html>`,
    { headers: { ...corsHeaders, "Content-Type": "text/html; charset=utf-8" } },
  );
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const url = new URL(req.url);
  const email = (url.searchParams.get("email") ?? "").trim().toLowerCase();
  const token = (url.searchParams.get("token") ?? "").trim();

  if (!email || !email.includes("@") || !token) {
    return htmlPage("Invalid link", "This unsubscribe link is missing or malformed.");
  }

  const admin = createClient(SUPABASE_URL, SERVICE);
  const secret = await getSecret(admin);
  if (!secret) {
    console.error("[unsubscribe] unsubscribe_secret not configured");
    return htmlPage("Unavailable", "Unsubscribe is temporarily unavailable. Please reply to the email instead.");
  }

  const expected = await hmacHex(secret, email);
  if (token !== expected) {
    return htmlPage("Invalid link", "This unsubscribe link is invalid or has been tampered with.");
  }

  if (req.method === "GET") {
    // Confirmation page; the POST below (and RFC 8058 one-click) does the work.
    return htmlPage(
      "Unsubscribe",
      `Stop cart reminders and promotional emails for <strong>${email}</strong>?`,
      `${url.pathname}${url.search}`,
    );
  }

  // POST: one-click (machine) or form confirm (human).
  await req.text().catch(() => ""); // consume body
  const { error } = await admin.from("email_suppressions").upsert(
    { email, reason: "unsubscribe" },
    { onConflict: "email" },
  );
  if (error) {
    console.error("[unsubscribe] suppression insert failed:", error.message);
    return htmlPage("Error", "Something went wrong. Please reply to the email and ask to be unsubscribed.");
  }

  const ct = req.headers.get("content-type") ?? "";
  if (ct.includes("application/x-www-form-urlencoded")) {
    return htmlPage("You're unsubscribed", `${email} will no longer receive cart reminders or promotional emails.`);
  }
  // RFC 8058 machine POST expects a bare 200.
  return new Response("ok", { headers: corsHeaders });
});
