import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-secret",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
// Cron secret lives in the public.internal_config table so pg_cron and the
// edge function can both read it without needing to sync env vars.
async function getCronSecrets(admin: ReturnType<typeof createClient>): Promise<string[]> {
  const out: string[] = [];
  const { data } = await admin
    .from("internal_config")
    .select("value")
    .eq("key", "sales_report_cron_secret")
    .maybeSingle();
  if (data?.value) out.push(String(data.value));
  const envVal = Deno.env.get("SALES_REPORT_CRON_SECRET");
  if (envVal) out.push(envVal);
  return out;
}

type Period = "week" | "month";

// Eastern-time boundaries. Uses fixed -05:00 (EST); DST drift is <=1hr which is
// acceptable for daily-bucketed sales reports.
function periodRange(period: Period, now = new Date()) {
  const end = now;
  const start = new Date(end);
  if (period === "week") start.setUTCDate(start.getUTCDate() - 7);
  else start.setUTCDate(start.getUTCDate() - 30);
  return { start: start.toISOString(), end: end.toISOString() };
}

async function buildReport(period: Period) {
  const admin = createClient(SUPABASE_URL, SERVICE);
  const { start, end } = periodRange(period);

  const { data: orders, error } = await admin
    .from("orders")
    .select("id, order_number, status, subtotal, shipping_cost, tax, total, created_at, user_id")
    .gte("created_at", start)
    .lte("created_at", end)
    .is("deleted_at", null)
    .not("status", "in", "(pending,cancelled)")
    .order("created_at", { ascending: false });
  if (error) throw error;

  // Checkouts started in the period (from checkout_customers table).
  const { data: checkouts } = await admin
    .from("checkout_customers")
    .select("order_total, created_at")
    .gte("created_at", start)
    .lte("created_at", end);
  const checkoutCount = checkouts?.length ?? 0;
  const checkoutTotal = (checkouts ?? []).reduce(
    (s: number, c: any) => s + Number(c.order_total || 0),
    0,
  );

  const orderIds = (orders ?? []).map((o) => o.id);
  let items: any[] = [];
  if (orderIds.length) {
    const { data: it } = await admin
      .from("order_items")
      .select("order_id, product_name, quantity, unit_price, total_price")
      .in("order_id", orderIds);
    items = it ?? [];
  }

  // Lookup customer names/emails via profiles for the digest.
  const userIds = Array.from(new Set((orders ?? []).map((o) => o.user_id).filter(Boolean)));
  const profileMap = new Map<string, { email?: string; full_name?: string }>();
  if (userIds.length) {
    const { data: profs } = await admin
      .from("profiles").select("user_id, email, full_name").in("user_id", userIds);
    for (const p of profs ?? []) profileMap.set(p.user_id, { email: p.email, full_name: p.full_name });
  }

  const revenue = (orders ?? []).reduce((s, o) => s + Number(o.total || 0), 0);
  const subtotal = (orders ?? []).reduce((s, o) => s + Number(o.subtotal || 0), 0);
  const shipping = (orders ?? []).reduce((s, o) => s + Number(o.shipping_cost || 0), 0);
  const tax = (orders ?? []).reduce((s, o) => s + Number(o.tax || 0), 0);
  const orderCount = orders?.length ?? 0;
  const aov = orderCount ? revenue / orderCount : 0;
  const uniqueCustomers = new Set((orders ?? []).map((o) => o.user_id)).size;

  // Daily buckets
  const daily = new Map<string, { revenue: number; orders: number }>();
  for (const o of orders ?? []) {
    const d = new Date(o.created_at).toISOString().slice(0, 10);
    const cur = daily.get(d) ?? { revenue: 0, orders: 0 };
    cur.revenue += Number(o.total || 0);
    cur.orders += 1;
    daily.set(d, cur);
  }
  const dailyArr = Array.from(daily.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, v]) => ({ date, revenue: +v.revenue.toFixed(2), orders: v.orders }));

  // Top products
  const prod = new Map<string, { units: number; revenue: number }>();
  for (const i of items) {
    const cur = prod.get(i.product_name) ?? { units: 0, revenue: 0 };
    cur.units += Number(i.quantity || 0);
    cur.revenue += Number(i.total_price || 0);
    prod.set(i.product_name, cur);
  }
  const topProducts = Array.from(prod.entries())
    .map(([name, v]) => ({ name, units: v.units, revenue: +v.revenue.toFixed(2) }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 10);

  return {
    period,
    start,
    end,
    totals: {
      revenue: +revenue.toFixed(2),
      subtotal: +subtotal.toFixed(2),
      shipping: +shipping.toFixed(2),
      tax: +tax.toFixed(2),
      orders: orderCount,
      aov: +aov.toFixed(2),
      uniqueCustomers,
      checkouts: checkoutCount,
      checkoutTotal: +checkoutTotal.toFixed(2),
    },
    daily: dailyArr,
    topProducts,
    recentOrders: (orders ?? []).slice(0, 20).map((o) => ({
      order_number: o.order_number,
      status: o.status,
      total: Number(o.total),
      created_at: o.created_at,
    })),
    orders: (orders ?? []).map((o) => ({
      id: o.id,
      order_number: o.order_number,
      status: o.status,
      total: Number(o.total),
      subtotal: Number(o.subtotal),
      shipping: Number(o.shipping_cost),
      tax: Number(o.tax),
      created_at: o.created_at,
      customer_email: profileMap.get(o.user_id)?.email ?? null,
      customer_name: profileMap.get(o.user_id)?.full_name ?? null,
      items: items
        .filter((i) => i.order_id === o.id)
        .map((i) => ({
          product_name: i.product_name,
          quantity: Number(i.quantity || 0),
          unit_price: Number(i.unit_price || 0),
          total_price: Number(i.total_price || 0),
        })),
    })),
  };
}

function money(n: number) {
  return `$${n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
}

function renderHtml(r: Awaited<ReturnType<typeof buildReport>>) {
  const label = r.period === "week" ? "Weekly" : "Monthly";
  const rangeStr = `${new Date(r.start).toLocaleDateString("en-US", { timeZone: "America/New_York" })} – ${new Date(r.end).toLocaleDateString("en-US", { timeZone: "America/New_York" })}`;
  const stat = (label: string, val: string) => `
    <td style="padding:14px 16px;border:1px solid #e5e7eb;background:#fafafa;">
      <div style="font-size:11px;color:#6b7280;text-transform:uppercase;letter-spacing:.05em;">${label}</div>
      <div style="font-size:20px;font-weight:700;color:#111827;margin-top:4px;">${val}</div>
    </td>`;
  const productRows = r.topProducts.map((p) => `
    <tr>
      <td style="padding:8px 12px;border-bottom:1px solid #f3f4f6;">${p.name}</td>
      <td style="padding:8px 12px;border-bottom:1px solid #f3f4f6;text-align:right;">${p.units}</td>
      <td style="padding:8px 12px;border-bottom:1px solid #f3f4f6;text-align:right;">${money(p.revenue)}</td>
    </tr>`).join("") || `<tr><td colspan="3" style="padding:12px;color:#6b7280;text-align:center;">No sales in this period.</td></tr>`;
  const dailyRows = r.daily.map((d) => `
    <tr>
      <td style="padding:6px 12px;border-bottom:1px solid #f3f4f6;">${d.date}</td>
      <td style="padding:6px 12px;border-bottom:1px solid #f3f4f6;text-align:right;">${d.orders}</td>
      <td style="padding:6px 12px;border-bottom:1px solid #f3f4f6;text-align:right;">${money(d.revenue)}</td>
    </tr>`).join("");

  return `<!doctype html><html><body style="font-family:Arial,sans-serif;background:#f9fafb;padding:24px;color:#111827;">
    <div style="max-width:720px;margin:0 auto;background:#fff;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;">
      <div style="padding:20px 24px;border-bottom:1px solid #e5e7eb;">
        <div style="font-size:12px;color:#6b7280;text-transform:uppercase;letter-spacing:.08em;">Amino Fuel Labs</div>
        <h1 style="margin:4px 0 0;font-size:22px;">${label} Sales Report</h1>
        <div style="color:#6b7280;font-size:13px;margin-top:4px;">${rangeStr}</div>
      </div>
      <div style="padding:18px 24px;background:#111827;color:#fff;">
        <div style="font-size:11px;text-transform:uppercase;letter-spacing:.1em;color:#9ca3af;">Total Orders This ${r.period === "week" ? "Week" : "Month"}</div>
        <div style="display:flex;align-items:baseline;gap:16px;margin-top:6px;flex-wrap:wrap;">
          <span style="font-size:32px;font-weight:800;">${r.totals.orders}</span>
          <span style="font-size:20px;font-weight:700;color:#10b981;">${money(r.totals.revenue)}</span>
        </div>
      </div>
      <div style="padding:20px 24px;">
        <table style="width:100%;border-collapse:collapse;"><tr>
          ${stat("Revenue", money(r.totals.revenue))}
          ${stat("Orders", String(r.totals.orders))}
        </tr><tr>
          ${stat("AOV", money(r.totals.aov))}
          ${stat("Customers", String(r.totals.uniqueCustomers))}
        </tr><tr>
          ${stat("Shipping", money(r.totals.shipping))}
          ${stat("Tax", money(r.totals.tax))}
        </tr><tr>
          ${stat("Checkouts Started", String((r.totals as any).checkouts ?? 0))}
          ${stat("Checkout Total", money((r.totals as any).checkoutTotal ?? 0))}
        </tr></table>

        <h2 style="font-size:15px;margin:24px 0 8px;">Top Products</h2>
        <table style="width:100%;border-collapse:collapse;font-size:13px;">
          <thead><tr style="background:#f9fafb;">
            <th style="text-align:left;padding:8px 12px;border-bottom:1px solid #e5e7eb;">Product</th>
            <th style="text-align:right;padding:8px 12px;border-bottom:1px solid #e5e7eb;">Units</th>
            <th style="text-align:right;padding:8px 12px;border-bottom:1px solid #e5e7eb;">Revenue</th>
          </tr></thead>
          <tbody>${productRows}</tbody>
        </table>

        ${r.daily.length ? `<h2 style="font-size:15px;margin:24px 0 8px;">Daily Breakdown</h2>
        <table style="width:100%;border-collapse:collapse;font-size:13px;">
          <thead><tr style="background:#f9fafb;">
            <th style="text-align:left;padding:6px 12px;border-bottom:1px solid #e5e7eb;">Date</th>
            <th style="text-align:right;padding:6px 12px;border-bottom:1px solid #e5e7eb;">Orders</th>
            <th style="text-align:right;padding:6px 12px;border-bottom:1px solid #e5e7eb;">Revenue</th>
          </tr></thead><tbody>${dailyRows}</tbody></table>` : ""}
      </div>
      <div style="padding:14px 24px;border-top:1px solid #e5e7eb;color:#9ca3af;font-size:11px;">
        Automated report from aminofuellabs.com
      </div>
    </div></body></html>`;
}

async function getRecipients(admin: ReturnType<typeof createClient>): Promise<string[]> {
  const emailRe = /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/;
  const extractRe = /[^\s<>"'(),;]+@[^\s<>"'(),;]+\.[^\s<>"'(),;]+/;
  const extract = (s: string): string | null => {
    const m = s.match(extractRe);
    if (!m) return null;
    const addr = m[0].replace(/[.,;>'")\]]+$/g, "").replace(/^[<'"(\[]+/, "");
    return emailRe.test(addr) ? addr : null;
  };
  const envRaw = Deno.env.get("SALES_REPORT_RECIPIENTS") || "";
  const envList = envRaw
    .split(/[,;\s]+/)
    .map((s) => extract(s.trim()))
    .filter((s): s is string => !!s);
  if (envList.length) return Array.from(new Set(envList));
  const { data } = await admin
    .from("user_roles").select("user_id").eq("role", "admin");
  const ids = (data ?? []).map((r: any) => r.user_id);
  if (!ids.length) return [];
  const { data: profs } = await admin
    .from("profiles").select("email").in("user_id", ids);
  const list = (profs ?? [])
    .map((p: any) => (typeof p.email === "string" ? extract(p.email) : null))
    .filter((e: string | null): e is string => !!e);
  return Array.from(new Set(list));
}

async function sendEmail(period: Period) {
  if (!RESEND_API_KEY) throw new Error("RESEND_API_KEY not configured");
  const admin = createClient(SUPABASE_URL, SERVICE);
  const recipients = await getRecipients(admin);
  if (!recipients.length) throw new Error("No recipients configured (set SALES_REPORT_RECIPIENTS or assign an admin role)");
  const report = await buildReport(period);
  const html = renderHtml(report);
  const subject = `${period === "week" ? "Weekly" : "Monthly"} Sales Report — ${report.totals.orders} orders, ${money(report.totals.revenue)}`;
  const send = (to: string[]) => fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: "Amino Fuel Labs <reports@aminofuellabs.com>",
      to,
      subject,
      html,
    }),
  });
  const res = await send(recipients);
  if (!res.ok) {
    await res.text(); // body may echo recipient addresses; not logged
    console.error(`Resend batch failed: ${res.status}. Retrying per-recipient.`);
    const sent: string[] = [];
    const failed: { to: string; error: string }[] = [];
    for (const r of recipients) {
      const one = await send([r]);
      if (one.ok) sent.push(r);
      else failed.push({ to: r, error: `${one.status} ${await one.text()}` });
    }
    if (!sent.length) throw new Error(`Resend failed for all ${failed.length} recipients (statuses: ${failed.map((f) => f.error.split(" ")[0]).join(", ")})`);
    return { sent_to: sent, failed, subject };
  }
  return { sent_to: recipients, subject };
}

function escHtml(v: unknown): string {
  return String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}

function renderDigestHtml(r: Awaited<ReturnType<typeof buildReport>>) {
  const label = r.period === "week" ? "Weekly" : "Monthly";
  const rangeStr = `${new Date(r.start).toLocaleDateString("en-US", { timeZone: "America/New_York" })} – ${new Date(r.end).toLocaleDateString("en-US", { timeZone: "America/New_York" })}`;
  const orderCards = r.orders.map((o) => {
    const dt = new Date(o.created_at).toLocaleString("en-US", { timeZone: "America/New_York" });
    const itemRows = o.items.map((i) => `
      <tr>
        <td style="padding:4px 8px;color:#374151;">${escHtml(i.product_name)} × ${escHtml(i.quantity)}</td>
        <td style="padding:4px 8px;text-align:right;color:#374151;">${money(i.total_price)}</td>
      </tr>`).join("") || `<tr><td colspan="2" style="padding:4px 8px;color:#9ca3af;">No line items</td></tr>`;
    const cust = escHtml(o.customer_name || o.customer_email || "—");
    return `
      <div style="border:1px solid #e5e7eb;border-radius:6px;margin-bottom:12px;overflow:hidden;">
        <div style="padding:10px 14px;background:#f9fafb;border-bottom:1px solid #e5e7eb;display:flex;justify-content:space-between;">
          <div>
            <div style="font-weight:700;color:#111827;">${escHtml(o.order_number)}</div>
            <div style="font-size:12px;color:#6b7280;">${cust} • ${dt} • ${escHtml(o.status)}</div>
          </div>
          <div style="font-size:18px;font-weight:700;color:#111827;">${money(o.total)}</div>
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:13px;">
          <tbody>${itemRows}</tbody>
        </table>
      </div>`;
  }).join("") || `<p style="color:#6b7280;">No orders in this period.</p>`;

  return `<!doctype html><html><body style="font-family:Arial,sans-serif;background:#f9fafb;padding:24px;color:#111827;">
    <div style="max-width:720px;margin:0 auto;background:#fff;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;">
      <div style="padding:20px 24px;border-bottom:1px solid #e5e7eb;">
        <div style="font-size:12px;color:#6b7280;text-transform:uppercase;letter-spacing:.08em;">Amino Fuel Labs</div>
        <h1 style="margin:4px 0 0;font-size:22px;">${label} Orders Digest</h1>
        <div style="color:#6b7280;font-size:13px;margin-top:4px;">${rangeStr}</div>
      </div>
      <div style="padding:18px 24px;background:#111827;color:#fff;">
        <div style="font-size:11px;text-transform:uppercase;letter-spacing:.1em;color:#9ca3af;">Total Orders</div>
        <div style="display:flex;align-items:baseline;gap:16px;margin-top:6px;flex-wrap:wrap;">
          <span style="font-size:32px;font-weight:800;">${r.totals.orders}</span>
          <span style="font-size:20px;font-weight:700;color:#10b981;">${money(r.totals.revenue)}</span>
        </div>
      </div>
      <div style="padding:20px 24px;">${orderCards}</div>
      <div style="padding:14px 24px;border-top:1px solid #e5e7eb;color:#9ca3af;font-size:11px;">Automated digest from aminofuellabs.com</div>
    </div></body></html>`;
}

async function sendDigest(period: Period) {
  if (!RESEND_API_KEY) throw new Error("RESEND_API_KEY not configured");
  const admin = createClient(SUPABASE_URL, SERVICE);
  const recipients = await getRecipients(admin);
  if (!recipients.length) throw new Error("No recipients configured");
  const report = await buildReport(period);
  const html = renderDigestHtml(report);
  const subject = `${period === "week" ? "Weekly" : "Monthly"} Orders Digest — ${report.totals.orders} orders, ${money(report.totals.revenue)}`;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: "Amino Fuel Labs <reports@aminofuellabs.com>",
      to: recipients,
      subject,
      html,
    }),
  });
  if (!res.ok) throw new Error(`Resend failed: ${res.status}`);
  return { sent_to: recipients, subject };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const url = new URL(req.url);
  const action = url.searchParams.get("action") || "data";
  const period = (url.searchParams.get("period") === "month" ? "month" : "week") as Period;

  try {
    // Cron-triggered send: authorized via shared secret header.
    if (action === "send" || action === "send-digest") {
      const provided = req.headers.get("x-cron-secret");
      const authHeader = req.headers.get("Authorization") || "";
      let authorized = false;
      const admin0 = createClient(SUPABASE_URL, SERVICE);
      const cronSecrets = await getCronSecrets(admin0);
      if (provided && cronSecrets.some((s) => s === provided)) authorized = true;
      // Also allow admin JWT to trigger a manual send
      if (!authorized && authHeader.startsWith("Bearer ")) {
        const userClient = createClient(SUPABASE_URL, ANON, {
          global: { headers: { Authorization: authHeader } },
        });
        const token = authHeader.slice(7);
        const { data: claims } = await userClient.auth.getClaims(token);
        const uid = claims?.claims?.sub;
        if (uid) {
          const admin = createClient(SUPABASE_URL, SERVICE);
          const { data: ok } = await admin.rpc("has_role", { _user_id: uid, _role: "admin" });
          authorized = !!ok;
        }
      }
      if (!authorized) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      const result = action === "send-digest" ? await sendDigest(period) : await sendEmail(period);
      return new Response(JSON.stringify({ ok: true, ...result }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Data fetch — admin JWT required
    const authHeader = req.headers.get("Authorization") || "";
    if (!authHeader.startsWith("Bearer ")) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    const userClient = createClient(SUPABASE_URL, ANON, {
      global: { headers: { Authorization: authHeader } },
    });
    const token = authHeader.slice(7);
    const { data: claims } = await userClient.auth.getClaims(token);
    const uid = claims?.claims?.sub;
    if (!uid) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    const admin = createClient(SUPABASE_URL, SERVICE);
    const { data: isAdmin } = await admin.rpc("has_role", { _user_id: uid, _role: "admin" });
    if (!isAdmin) return new Response(JSON.stringify({ error: "Forbidden" }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const report = await buildReport(period);
    return new Response(JSON.stringify(report), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    console.error("sales-report error", e);
    return new Response(JSON.stringify({ error: (e as Error).message }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});