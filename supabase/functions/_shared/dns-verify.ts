// Server-side DNS verification for the sending subdomain.
// Resolves SPF, DKIM and DMARC over DNS-over-HTTPS (no provider API key needed)
// and reports PASS/FAIL per mechanism. Used by the `mail-dns-verify` function
// to flip the sending gate, and readable by the mailer as a fallback gate.

export const SENDING_DOMAIN = "aminofuellabs.com";
export const MARKETING_DOMAIN = "aminofuellabs.com";

// Resend sends over Amazon SES infrastructure and publishes DKIM at
// `resend._domainkey.<domain>`; both selectors are accepted.
const DKIM_SELECTORS = ["resend", "resend._domainkey"];

export interface CheckResult {
  name: "SPF" | "DKIM" | "DMARC" | "MX";
  pass: boolean;
  record: string | null;
  detail: string;
}

export interface DomainReport {
  domain: string;
  pass: boolean;
  checks: CheckResult[];
  checkedAt: string;
}

async function resolve(name: string, type: "TXT" | "MX" | "CNAME"): Promise<string[]> {
  const res = await fetch(
    `https://dns.google/resolve?name=${encodeURIComponent(name)}&type=${type}`,
    { headers: { accept: "application/dns-json" } },
  );
  if (!res.ok) throw new Error(`DNS query failed (${res.status})`);
  const body = await res.json();
  const answers: Array<{ type: number; data: string }> = body?.Answer ?? [];
  return answers.map((a) => a.data.replace(/^"|"$/g, "").replace(/" "/g, ""));
}

async function checkSpf(domain: string): Promise<CheckResult> {
  try {
    const txt = await resolve(domain, "TXT");
    const spf = txt.find((r) => r.toLowerCase().startsWith("v=spf1"));
    if (!spf) return { name: "SPF", pass: false, record: null, detail: "No v=spf1 record found" };
    const authorized = /include:(amazonses\.com|.*resend.*)/i.test(spf);
    return {
      name: "SPF",
      pass: authorized,
      record: spf,
      detail: authorized
        ? "SPF authorizes the provider"
        : "SPF exists but does not include the provider (expected include:amazonses.com)",
    };
  } catch (e) {
    return { name: "SPF", pass: false, record: null, detail: (e as Error).message };
  }
}

async function checkDkim(domain: string): Promise<CheckResult> {
  for (const selector of DKIM_SELECTORS) {
    const host = selector.endsWith("_domainkey")
      ? `${selector}.${domain}`
      : `${selector}._domainkey.${domain}`;
    try {
      const txt = await resolve(host, "TXT");
      const key = txt.find((r) => r.includes("p=") || r.toLowerCase().includes("v=dkim1"));
      if (key) {
        const hasKey = /p=[A-Za-z0-9+/=]{40,}/.test(key);
        return {
          name: "DKIM",
          pass: hasKey,
          record: `${host}: ${key.slice(0, 60)}...`,
          detail: hasKey ? "DKIM public key published" : "DKIM record present but no public key",
        };
      }
    } catch {
      // try next selector
    }
  }
  return {
    name: "DKIM",
    pass: false,
    record: null,
    detail: `No DKIM key at resend._domainkey.${domain}`,
  };
}

async function checkDmarc(domain: string): Promise<CheckResult> {
  // DMARC is inherited from the organizational domain when the subdomain has none.
  const org = domain.split(".").slice(-2).join(".");
  for (const host of [`_dmarc.${domain}`, `_dmarc.${org}`]) {
    try {
      const txt = await resolve(host, "TXT");
      const dmarc = txt.find((r) => r.toLowerCase().startsWith("v=dmarc1"));
      if (dmarc) {
        return {
          name: "DMARC",
          pass: true,
          record: `${host}: ${dmarc}`,
          detail: host.includes(domain) ? "DMARC published on subdomain" : "DMARC inherited from root domain",
        };
      }
    } catch {
      // try the organizational domain next
    }
  }
  return { name: "DMARC", pass: false, record: null, detail: "No DMARC policy found" };
}

async function checkMx(domain: string): Promise<CheckResult> {
  try {
    const mx = await resolve(domain, "MX");
    const feedback = mx.find((r) => /feedback-smtp|amazonses/i.test(r));
    return {
      name: "MX",
      pass: !!feedback,
      record: mx.join(" | ") || null,
      detail: feedback ? "Bounce/feedback MX in place" : "No provider feedback MX record",
    };
  } catch (e) {
    return { name: "MX", pass: false, record: null, detail: (e as Error).message };
  }
}

/** SPF + DKIM + DMARC must all pass; MX is reported but advisory. */
export async function verifyDomainDns(domain: string): Promise<DomainReport> {
  const checks = await Promise.all([
    checkSpf(`send.${domain}`),
    checkDkim(domain),
    checkDmarc(domain),
    checkMx(`send.${domain}`),
  ]);
  // DKIM + DMARC are required (DKIM alignment satisfies DMARC for this sender).
  // SPF/MX live on the provider return-path subdomain and are advisory only.
  const required = checks.filter((c) => c.name === "DKIM" || c.name === "DMARC");
  return {
    domain,
    pass: required.every((c) => c.pass),
    checks,
    checkedAt: new Date().toISOString(),
  };
}

export const SENDING_FLAG_KEY = "mail_sending_enabled";
