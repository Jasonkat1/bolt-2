// Transactional email templates. Each renderer returns matching HTML + text.
// Never include payment card data, full payment credentials, or secrets here.

import { BUSINESS_ADDRESS, REPLY_TO, htmlToText } from "../mailer.ts";

export interface Rendered {
  subject: string;
  html: string;
  text: string;
}

export const esc = (v: unknown): string =>
  String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

const money = (n: unknown) => `$${Number(n ?? 0).toFixed(2)}`;

function layout(title: string, bodyHtml: string): string {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/><title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background:#f4f6f8;font-family:Arial,Helvetica,sans-serif;color:#111">
  <div style="max-width:620px;margin:0 auto;padding:24px">
    <div style="background:#0b0f19;color:#fff;padding:18px 22px;border-radius:10px 10px 0 0">
      <div style="font-size:20px;font-weight:700;letter-spacing:.5px">AMINO FUEL LABS</div>
      <div style="font-size:12px;opacity:.75">Research-use-only peptides</div>
    </div>
    <div style="background:#fff;padding:24px 22px;border:1px solid #e5e7eb;border-top:0;border-radius:0 0 10px 10px">
      ${bodyHtml}
      <hr style="border:0;border-top:1px solid #e5e7eb;margin:24px 0"/>
      <p style="font-size:12px;color:#6b7280;margin:0">
        Questions? Reply to this email or write to ${esc(REPLY_TO)}.<br/>
        ${esc(BUSINESS_ADDRESS)}<br/>
        All products are sold for laboratory research use only.
      </p>
    </div>
  </div>
</body></html>`;
}

function finish(subject: string, html: string): Rendered {
  return { subject, html, text: htmlToText(html) };
}

const btn = (href: string, label: string) =>
  `<p style="margin:22px 0"><a href="${esc(href)}" style="background:#0b0f19;color:#fff;text-decoration:none;padding:12px 20px;border-radius:8px;display:inline-block;font-weight:700">${esc(label)}</a></p>`;

// ---------------------------------------------------------------------------

export function paymentConfirmation(d: Record<string, unknown>): Rendered {
  const ref = esc(d.orderNumber);
  const html = layout(
    "Payment received",
    `<h1 style="font-size:20px;margin:0 0 12px">Payment received</h1>
     <p>Hi ${esc(d.firstName || "there")}, we've received your payment for order <strong>#${ref}</strong>.</p>
     <table style="width:100%;border-collapse:collapse;font-size:14px;margin-top:12px">
       <tr><td style="padding:6px 0;color:#6b7280">Order</td><td style="text-align:right">#${ref}</td></tr>
       <tr><td style="padding:6px 0;color:#6b7280">Amount paid</td><td style="text-align:right"><strong>${money(d.amount)}</strong></td></tr>
       <tr><td style="padding:6px 0;color:#6b7280">Method</td><td style="text-align:right">${esc(d.method || "Secure payment link")}</td></tr>
     </table>
     <p style="margin-top:16px">Your order is now queued for packing. You'll get a shipping confirmation with tracking as soon as it leaves our facility.</p>`,
  );
  return finish(`Payment received for order #${ref} — Amino Fuel Labs`, html);
}

export function shippingConfirmation(d: Record<string, unknown>): Rendered {
  const ref = esc(d.orderNumber);
  const tracking = d.trackingNumber ? esc(d.trackingNumber) : "";
  const html = layout(
    "Your order has shipped",
    `<h1 style="font-size:20px;margin:0 0 12px">Your order is on the way</h1>
     <p>Hi ${esc(d.firstName || "there")}, order <strong>#${ref}</strong> has shipped.</p>
     <table style="width:100%;border-collapse:collapse;font-size:14px;margin-top:12px">
       <tr><td style="padding:6px 0;color:#6b7280">Carrier</td><td style="text-align:right">${esc(d.carrier || "USPS")}</td></tr>
       ${tracking ? `<tr><td style="padding:6px 0;color:#6b7280">Tracking</td><td style="text-align:right"><strong>${tracking}</strong></td></tr>` : ""}
       ${d.estimatedDelivery ? `<tr><td style="padding:6px 0;color:#6b7280">Estimated delivery</td><td style="text-align:right">${esc(d.estimatedDelivery)}</td></tr>` : ""}
     </table>
     ${d.trackingUrl ? btn(String(d.trackingUrl), "Track shipment") : ""}
     <p>Store all vials as described on the product page once they arrive.</p>`,
  );
  return finish(`Order #${ref} has shipped — Amino Fuel Labs`, html);
}

export function contactAcknowledgment(d: Record<string, unknown>): Rendered {
  const html = layout(
    "We received your message",
    `<h1 style="font-size:20px;margin:0 0 12px">Thanks for reaching out</h1>
     <p>Hi ${esc(d.firstName || d.fullName || "there")}, we've received your message and a member of our team will reply within one business day.</p>
     ${d.message ? `<blockquote style="margin:16px 0;padding:12px 16px;background:#f9fafb;border-left:3px solid #0b0f19;font-size:14px;color:#374151">${esc(d.message).replace(/\n/g, "<br/>")}</blockquote>` : ""}
     <p>If you need to add anything, just reply to this email.</p>`,
  );
  return finish("We received your message — Amino Fuel Labs", html);
}

export function accountEmail(d: Record<string, unknown>): Rendered {
  const kind = String(d.kind || "password_reset");
  const isWelcome = kind === "welcome";
  const heading = isWelcome ? "Welcome to Amino Fuel Labs" : "Reset your password";
  const body = isWelcome
    ? `<p>Your account is ready. You can now track orders, save shipping addresses and reorder in a couple of clicks.</p>`
    : `<p>We received a request to reset the password for your Amino Fuel Labs account. This link expires in 60 minutes. If you didn't request it, you can safely ignore this email.</p>`;
  const html = layout(
    heading,
    `<h1 style="font-size:20px;margin:0 0 12px">${esc(heading)}</h1>
     <p>Hi ${esc(d.firstName || "there")},</p>
     ${body}
     ${d.actionUrl ? btn(String(d.actionUrl), isWelcome ? "Browse the catalog" : "Reset password") : ""}`,
  );
  return finish(
    isWelcome ? "Welcome to Amino Fuel Labs" : "Reset your Amino Fuel Labs password",
    html,
  );
}

/** Internal ops copy for contact / wholesale submissions. */
export function internalContactNotice(d: Record<string, unknown>): Rendered {
  const rows = Object.entries(d)
    .filter(([k, v]) => k !== "attachment" && v !== undefined && v !== null && v !== "")
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 10px;border-bottom:1px solid #eee"><b>${esc(k)}</b></td><td style="padding:6px 10px;border-bottom:1px solid #eee">${esc(v).replace(/\n/g, "<br/>")}</td></tr>`,
    )
    .join("");
  const html = layout(
    "New inbound submission",
    `<h1 style="font-size:20px;margin:0 0 12px">New submission</h1>
     <table style="width:100%;border-collapse:collapse;font-size:14px">${rows}</table>`,
  );
  const who = String(d.businessName || d.fullName || d.email || "website");
  return finish(d.businessName ? `Wholesale Application — ${who}` : `New submission — ${who}`, html);
}

export const TEMPLATES: Record<string, (d: Record<string, unknown>) => Rendered> = {
  "payment-confirmation": paymentConfirmation,
  "shipping-confirmation": shippingConfirmation,
  "contact-acknowledgment": contactAcknowledgment,
  "account-email": accountEmail,
  "internal-contact-notice": internalContactNotice,
};
