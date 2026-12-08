/**
 * Amino Fuel Labs: additive source-document links and SEO regression checks.
 * Run on the server or during SSR using trusted catalog records.
 * No DOM mutation, requests, redirects, metadata edits, or publication.
 * A reviewed flag records a human verification; this module cannot verify a lab.
 */

const SITE = 'https://www.aminofuellabs.com';

function httpsUrl(value, relative = false) {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const url = relative ? new URL(value, SITE) : new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password) return null;
    return url;
  } catch {
    return null;
  }
}

function present(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

// Keep meaningful queries and fragments: different reports may share a path.
function linkKey(value) {
  const url = httpsUrl(value, true);
  return url ? url.href : null;
}

/**
 * Adds a link to an ORIGINAL laboratory report only when its trusted record
 * matches the selected product, variant AND lot. It never infers a report URL.
 * Return shape: { links: [{key, href, label}], issues: [string] }.
 * Existing links must include the page's current source-document links.
 */
export function planSourceReportLink({
  productId,
  variantId,
  lotNumber,
  report,
  existingLinks = [],
  hasEquivalentSourceLink = false,
  allowedReportOrigins = [],
}) {
  const empty = (issue) => ({ links: [], issues: issue ? [issue] : [] });

  if (hasEquivalentSourceLink) return empty();

  if (![productId, variantId, lotNumber].every(present)) {
    return empty('Select an exact product, variant and lot before linking a report.');
  }

  if (!report) return empty('No original laboratory report record is available.');

  if (
    report.productId !== productId ||
    report.variantId !== variantId ||
    report.lotNumber !== lotNumber
  ) {
    return empty('Report product, variant or lot does not match the selected material.');
  }

  if (
    report.reviewed !== true ||
    ![report.reportId, report.labName, report.reviewedBy].every(present) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(report.reviewedAt || '') ||
    !Number.isFinite(Date.parse(report.reviewedAt))
  ) {
    return empty('Original report needs a recorded verification by your team.');
  }

  const url = httpsUrl(report.originalReportUrl);
  const allowed = new Set(
    allowedReportOrigins.map((value) => httpsUrl(value)?.origin).filter(Boolean),
  );
  if (!url || !allowed.has(url.origin)) {
    return empty('Report must use HTTPS on an explicitly approved document origin.');
  }

  const key = linkKey(url.href);
  const existing = new Set(
    existingLinks
      .map((link) => linkKey(typeof link === 'string' ? link : link?.href))
      .filter(Boolean),
  );
  if (existing.has(key)) return empty();

  return {
    links: [
      {
        key: `${productId}:${variantId}:${lotNumber}:${report.reportId}`,
        href: url.href,
        label: `Original ${report.labName} report — lot ${lotNumber}`,
      },
    ],
    issues: [],
  };
}

/**
 * Compare TWO EXPLICIT statements about the same lot and analytical test.
 * Inputs: [{lotNumber, test, status: 'documented'|'not-claimed', source}].
 * Missing evidence is not treated as a negative test result.
 * Returns review issues; never rewrites scientific results automatically.
 */
export function findEvidenceConflicts(statements = []) {
  const groups = new Map();
  for (const item of statements) {
    if (
      ![item?.lotNumber, item?.test, item?.source].every(present) ||
      !['documented', 'not-claimed'].includes(item.status)
    )
      continue;
    const key = JSON.stringify([item.lotNumber, item.test]);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  }

  return [...groups.values()]
    .filter((items) => new Set(items.map((item) => item.status)).size > 1)
    .map((items) => ({
      lotNumber: items[0].lotNumber,
      test: items[0].test,
      sources: [...new Set(items.map((item) => item.source))],
      message: 'Conflicting documentation claims: reconcile against the original report.',
    }));
}

function stable(value) {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return '[' + value.map(stable).join(',') + ']';
  return (
    '{' +
    Object.keys(value)
      .sort()
      .map((key) => JSON.stringify(key) + ':' + stable(value[key]))
      .join(',') +
    '}'
  );
}

/**
 * Feed BEFORE and AFTER snapshots from the SAME route and selected variant.
 * Run in CI/previews, never in the customer-facing request path.
 */
export function assertPreservedSeo(before, after) {
  const fields = [
    'url',
    'status',
    'title',
    'metaDescription',
    'canonical',
    'robots',
    'h1',
    'structuredData',
    'price',
    'availability',
  ];
  const has = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
  const missing = fields.filter((key) => !has(before || {}, key) || !has(after || {}, key));
  if (missing.length) throw new Error('Incomplete SEO snapshot: ' + missing.join(', '));
  const changed = fields.filter((key) => stable(before[key]) !== stable(after[key]));
  if (changed.length) throw new Error('Protected SEO fields changed: ' + changed.join(', '));
  return true;
}
