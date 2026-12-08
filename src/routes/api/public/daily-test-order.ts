import { createFileRoute } from "@tanstack/react-router";

// Daily noon (Eastern) test order placed exactly like a guest customer would:
// calls the same order-email service the checkout page uses, with only the
// public key (no sign-in). Then confirms both emails were logged as sent.
// Alerts info@aminofuellabs.com if anything fails.
// Called by a scheduled job with the shared report secret.

const TEST_RECIPIENT = "jkatz20@gmail.com";
const STORE_INBOX = "info@aminofuellabs.com";

async function alertFailure(reason: string) {
  const key = process.env["RESEND_API_KEY"];
  if (!key) return;
  const safe = reason.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: "Amino Fuel Labs Reports <orders@aminofuellabs.com>",
      to: [STORE_INBOX],
      subject: "ALERT: Daily test order failed",
      html: `<div style="font-family:Arial,sans-serif"><h2>Daily test order failed</h2><p>${safe}</p><p>Real customer checkouts may be affected — please check the site.</p></div>`,
    }),
  }).catch(() => {});
}

export const Route = createFileRoute("/api/public/daily-test-order")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

        const provided =
          request.headers.get("x-cron-secret")?.trim() ??
          (request.headers.get("authorization") ?? "").replace(/^[Bb]earer /, "").trim();
        const { data: cfg } = await supabaseAdmin
          .from("internal_config")
          .select("value")
          .eq("key", "email_report_cron_secret")
          .maybeSingle();
        if (!provided || !cfg?.value || provided !== String(cfg.value)) {
          return Response.json({ error: "Unauthorized" }, { status: 401 });
        }

        const url = process.env["SUPABASE_URL"];
        const anon = process.env["SUPABASE_PUBLISHABLE_KEY"] || process.env["SUPABASE_ANON_KEY"];
        if (!url || !anon) {
          await alertFailure("Backend settings missing for the test order.");
          return Response.json({ error: "Missing config" }, { status: 500 });
        }

        // BPC-157 10mg — prices are re-checked server-side, same as real orders.
        const startedAt = new Date().toISOString();
        const orderData = {
          templateName: "order-confirmation",
          items: [{ id: 1, name: "BPC-157 10mg", price: "$65.00", quantity: 1 }],
          shipping: {
            firstName: "Daily Test",
            lastName: "Customer",
            email: TEST_RECIPIENT,
            phone: "2125550100",
            address: "1 Test Street",
            city: "New York",
            state: "NY",
            zipCode: "10001",
          },
          subtotal: 65,
          discount: 0,
          bulkDiscount: 0,
          shippingCost: 9.99,
          shippingMethod: "Standard",
          tax: 5.61,
          total: 80.6,
        };

        const res = await fetch(`${url}/functions/v1/send-transactional-email`, {
          method: "POST",
          // Send the store's own address as the origin, exactly like the checkout page in a browser.
          headers: { apikey: anon, "Content-Type": "application/json", Origin: "https://www.aminofuellabs.com" },
          body: JSON.stringify(orderData),
        });
        const body = await res.text();
        if (!res.ok) {
          const reason = `Checkout order service returned ${res.status}: ${body.slice(0, 500)}`;
          console.error(reason);
          await alertFailure(reason);
          return Response.json({ ok: false, error: reason }, { status: 502 });
        }

        // Confirm both emails were logged.
        await new Promise((r) => setTimeout(r, 3000));
        const { data: logs } = await supabaseAdmin
          .from("email_send_log")
          .select("recipient, status")
          .gte("created_at", startedAt);
        const sentTo = new Set(
          (logs ?? []).filter((l) => l.status === "sent").map((l) => String(l.recipient).toLowerCase()),
        );
        const customerOk = sentTo.has(TEST_RECIPIENT);
        const storeOk = sentTo.has(STORE_INBOX);
        if (!customerOk || !storeOk) {
          const reason = `Order went in but emails not confirmed — customer receipt: ${customerOk ? "sent" : "missing"}, store copy: ${storeOk ? "sent" : "missing"}.`;
          await alertFailure(reason);
          return Response.json({ ok: false, error: reason, response: body.slice(0, 500) }, { status: 502 });
        }

        return Response.json({ ok: true, customerOk, storeOk, response: body.slice(0, 500) });
      },
    },
  },
});
