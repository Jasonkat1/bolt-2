/**
 * Compliance filter for /buy/:slug sales copy.
 *
 * Product sales pages must stay focused on compound identity, laboratory
 * research context, verified specifications, batch documentation, price,
 * availability and fulfillment. Human dosing/administration guidance,
 * outcome claims and competitor superiority claims are removed here so that
 * BOTH the rendered page and the server-rendered JSON-LD/head use the same
 * sanitized copy. Study summaries belong on editorial research pages.
 */

/** Phrases that must never appear in product-page copy or FAQ schema. */
export const RISKY_COPY_PATTERNS: RegExp[] = [
  // Human dosing / administration
  /\bdos(?:e|es|ed|ing|age|ages)\b/i,
  /\binject(?:ion|ions|ed|ing|able)?\b/i,
  /\bsubcutaneous(?:ly)?\b/i,
  /\bsyringe(?:s)?\b/i,
  /\bu-?100\b/i,
  /\b(?:insulin )?units?\b(?=[^a-z]*(?:=|on a|of))/i,
  /\bescalat(?:e|ed|ion|ing)\b/i,
  /\bcycle length\b/i,
  /\btitrat(?:e|ion|ing)\b/i,
  /\bmcg per\b|\bmg per week\b|\bweekly \d/i,
  /\bper kg\b|\bµg\/kg\b|\bmcg\/kg\b/i,
  // Human outcome claims
  /\bweight loss\b/i,
  /\bfat loss\b|\bburns? fat\b/i,
  /\blose weight\b/i,
  /\bmean (?:body )?weight\b/i,
  /\bbuilds? muscle\b/i,
  /\banti-?aging (?:benefit|effect|result)/i,
  /\bsexual performance\b|\blibido\b/i,
  /\bheals?\b|\bcures?\b|\btreats?\b|\breverses?\b/i,
  // Sales / superiority claims
  /\bbest place to buy\b/i,
  /\bgold standard\b/i,
  /\b#\s?1\b|\bnumber one supplier\b/i,
  /\blowest (?:verified )?(?:price|cost)\b/i,
  /\boutperform(?:s|ed|ing)?\b/i,
  /\bwhich is better\b/i,
  /\bwhich size should\b/i,
  /\bcheapest\b/i,
  // Combined-use recommendations
  /\bstack(?:s|ed|ing)?\b/i,
  /\bpair(?:s|ed|ing)? (?:it )?with\b/i,
  // Support answering dosing questions
  /\bdosing questions\b/i,
];

/** True when a block of copy contains language disallowed on /buy pages. */
export function isRiskyCopy(text?: string | null): boolean {
  if (!text) return false;
  return RISKY_COPY_PATTERNS.some((re) => re.test(text));
}

/** Returns the copy unchanged, or undefined when it violates the filter. */
export function safeCopy(text?: string | null): string | undefined {
  if (!text) return undefined;
  return isRiskyCopy(text) ? undefined : text;
}

/** Keeps only compliant items from a list of copy blocks. */
export function safeList(items?: readonly string[] | null): string[] {
  return (items ?? []).filter((item) => !isRiskyCopy(item));
}

/** Keeps only compliant FAQ entries (question and answer both checked). */
export function safeFaqs<T extends { q: string; a: string }>(faqs: readonly T[]): T[] {
  return faqs.filter((f) => !isRiskyCopy(f.q) && !isRiskyCopy(f.a));
}

/** First matching risky phrase, for validation reporting. */
export function firstRiskyMatch(text?: string | null): string | undefined {
  if (!text) return undefined;
  for (const re of RISKY_COPY_PATTERNS) {
    const m = re.exec(text);
    if (m) return m[0];
  }
  return undefined;
}

/**
 * Research-topic labels in the catalog were written as consumer marketing
 * terms. On product pages they are restated as the laboratory pathway or model
 * actually being studied, without changing the compound's meaning.
 */
const TERM_REWRITES: [RegExp, string][] = [
  [/\bfat[-\s]?burning\b/gi, "lipid-metabolism"],
  [/\bfat loss\b/gi, "lipid metabolism"],
  [/\bweight[-\s]loss\b/gi, "body-weight regulation"],
  [/\bweight loss\b/gi, "body-weight regulation"],
  [/\banti-?obesity\b/gi, "metabolic"],
  [/\blibido\b/gi, "melanocortin signaling"],
  [/\bsexual performance\b/gi, "melanocortin signaling"],
  [/\bsexual function\b/gi, "melanocortin signaling"],
  [/\bsexual response\b/gi, "melanocortin receptor response"],
  [/\banti-?aging\b/gi, "cellular-senescence"],
  [/\bmuscle building\b/gi, "myogenesis"],
];

export function rewriteResearchTerms(text: string): string {
  return TERM_REWRITES.reduce((acc, [re, to]) => acc.replace(re, to), text);
}
