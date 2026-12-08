// Deliverability checklist run before outbound mail (order confirmations first).
//
// Validates the live DNS authentication posture of the sending domain —
// SPF, DKIM, DMARC (and the advisory return-path MX) — and classifies the
// result:
//
//   blocking  -> DKIM missing/broken. Unsigned mail from a DMARC domain is a
//                guaranteed spam placement, so the send is stopped.
//   warnings  -> SPF / DMARC / MX issues. Logged loudly, send continues.
//
// Results are cached for 15 minutes so a burst of checkout emails performs at
// most one DNS sweep.

import { verifyDomainDns, type CheckResult } from "./dns-verify.ts";

export interface DeliverabilityReport {
  domain: string;
  pass: boolean;
  /** True when a check failed that makes spam placement near-certain. */
  blocking: boolean;
  checks: CheckResult[];
  warnings: string[];
  blockers: string[];
  checkedAt: string;
  cached: boolean;
}

const CACHE_TTL_MS = 15 * 60 * 1000;
const cache = new Map<string, { report: DeliverabilityReport; at: number }>();

/** Checks that must pass or mail is withheld. */
const BLOCKING_CHECKS = new Set<CheckResult["name"]>(["DKIM"]);

export async function runDeliverabilityChecklist(
  domain: string,
  opts: { force?: boolean } = {},
): Promise<DeliverabilityReport> {
  const hit = cache.get(domain);
  if (!opts.force && hit && Date.now() - hit.at < CACHE_TTL_MS) {
    return { ...hit.report, cached: true };
  }

  let checks: CheckResult[] = [];
  try {
    checks = (await verifyDomainDns(domain)).checks;
  } catch (e) {
    // A DNS lookup outage must not silently drop mail: report it as a warning
    // and let the provider-level gate decide.
    const report: DeliverabilityReport = {
      domain,
      pass: false,
      blocking: false,
      checks: [],
      warnings: [`DNS checklist unavailable: ${(e as Error).message}`],
      blockers: [],
      checkedAt: new Date().toISOString(),
      cached: false,
    };
    return report;
  }

  const failed = checks.filter((c) => !c.pass);
  const blockers = failed.filter((c) => BLOCKING_CHECKS.has(c.name)).map(
    (c) => `${c.name}: ${c.detail}`,
  );
  const warnings = failed.filter((c) => !BLOCKING_CHECKS.has(c.name)).map(
    (c) => `${c.name}: ${c.detail}`,
  );

  const report: DeliverabilityReport = {
    domain,
    pass: failed.length === 0,
    blocking: blockers.length > 0,
    checks,
    warnings,
    blockers,
    checkedAt: new Date().toISOString(),
    cached: false,
  };

  cache.set(domain, { report, at: Date.now() });

  if (report.blocking) {
    console.error(`[deliverability] ${domain} BLOCKED — ${blockers.join(" | ")}`);
  } else if (warnings.length) {
    console.warn(`[deliverability] ${domain} misconfigured — ${warnings.join(" | ")}`);
  } else {
    console.log(`[deliverability] ${domain} SPF/DKIM/DMARC all pass`);
  }

  return report;
}

/** Clears the cached checklist (used after DNS changes). */
export function resetDeliverabilityCache(domain?: string) {
  if (domain) cache.delete(domain);
  else cache.clear();
}
