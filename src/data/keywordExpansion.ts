/**
 * Programmatic keyword expansion for /buy/:slug landing pages.
 *
 * Generates a large, de-duplicated set of research-use keyword variations for
 * each product from a fixed template list. Purely metadata — no copy, pricing,
 * catalog, cart, or checkout behaviour is affected.
 *
 * All phrasing stays research-use-only: no dosing, human-use, therapeutic or
 * superiority language.
 */

/** Site-wide research-procurement terms shared by every product page. */
export const GLOBAL_RESEARCH_KEYWORDS: string[] = [
  "peptides",
  "peptide",
  "research peptides",
  "research peptide",
  "research peptides for sale",
  "buy research peptides",
  "buy research peptides online",
  "research peptides USA",
  "research peptides online store",
  "research peptide company",
  "research peptide suppliers USA",
  // Terms the #1 ranked research-peptides brand holds position 1–3 for.
  "peptides for sale",
  "peptides for sale online",
  "peptide for sale",
  "peptide sales",
  "buy peptide",
  "buy peptides",
  "buy peptides online",
  "where to buy peptides",
  "where to buy peptides online",
  "how to get peptides",
  "high purity peptides",
  "wholesale peptides",
  "bulk peptides",
  "peptide websites",
  "best peptide website",
  "verified peptides",
  "trusted peptide supplier",
  "peptides online",
  "peptide shop",
  "peptide store",
  "peptide supplier",
  "peptide vendor",
  "peptide vendors USA",
  "online peptide supplier",
  "best research peptide company",
  "american research peptides",
  "US made peptides",
  "made in USA peptides",
  "high purity research peptides",
  "99% purity peptides",
  "99 percent pure peptides",
  "third party tested peptides",
  "lab tested peptides",
  "HPLC tested peptides",
  "mass spec tested peptides",
  "peptides with COA",
  "research peptides with COA",
  "COA verified peptides",
  "batch tested peptides",
  "USA research peptides",
  "research grade peptides",
  "laboratory research peptides",
  "laboratory grade peptides",
  "peptide vials",
  "lyophilized peptides",
  "lyophilized peptide vials",
  "bulk research peptides",
  "wholesale research peptides",
  "bulk peptide pricing",
  "fast shipping research peptides",
  "same day shipping peptides",
  "domestic peptide shipping",
  "peptide research supplies",
  "in vitro research peptides",
  "preclinical research peptides",
  "research use only peptides",
  "peptide purity testing",
  "peptide certificate of analysis",
  "peptide COA lookup",
  "peptide storage guidelines",
  "reconstitution research peptides",
  "peptide research chemicals",
  "research chemicals USA",
  "peptide catalog",
  "peptide price list",
];

/** Templates applied to every product short name. */
const NAME_TEMPLATES: ((n: string) => string)[] = [
  (n) => `buy ${n}`,
  (n) => `buy ${n} online`,
  (n) => `buy ${n} USA`,
  (n) => `buy ${n} peptide`,
  (n) => `buy ${n} peptide online`,
  (n) => `buy ${n} for research`,
  (n) => `buy ${n} research peptide`,
  (n) => `buy ${n} with COA`,
  (n) => `order ${n}`,
  (n) => `order ${n} online`,
  (n) => `order ${n} peptide`,
  (n) => `purchase ${n}`,
  (n) => `purchase ${n} online`,
  (n) => `shop ${n}`,
  (n) => `shop ${n} peptide`,
  (n) => `${n}`,
  (n) => `${n} peptide`,
  (n) => `${n} peptide USA`,
  (n) => `${n} for sale`,
  (n) => `${n} for sale online`,
  (n) => `${n} peptide for sale`,
  (n) => `${n} peptide for sale USA`,
  (n) => `${n} research peptide`,
  (n) => `${n} research peptide for sale`,
  (n) => `${n} research chemical`,
  (n) => `${n} research chemical for sale`,
  (n) => `${n} research use only`,
  (n) => `${n} for research`,
  (n) => `${n} for laboratory research`,
  (n) => `${n} laboratory research peptide`,
  (n) => `${n} in vitro research`,
  (n) => `${n} preclinical research`,
  (n) => `${n} price`,
  (n) => `${n} prices`,
  (n) => `${n} cost`,
  (n) => `${n} price per vial`,
  (n) => `${n} best price`,
  (n) => `${n} sale`,
  (n) => `${n} supplier`,
  (n) => `${n} suppliers USA`,
  (n) => `${n} vendor`,
  (n) => `${n} vendors USA`,
  (n) => `best ${n} vendor`,
  (n) => `trusted ${n} supplier`,
  (n) => `reliable ${n} source`,
  (n) => `${n} source USA`,
  (n) => `${n} manufacturer`,
  (n) => `${n} distributor`,
  (n) => `${n} wholesale`,
  (n) => `${n} bulk order`,
  (n) => `bulk ${n}`,
  (n) => `wholesale ${n} peptide`,
  (n) => `${n} USA`,
  (n) => `${n} made in USA`,
  (n) => `${n} domestic shipping`,
  (n) => `${n} fast shipping`,
  (n) => `${n} same day shipping`,
  (n) => `${n} free shipping`,
  (n) => `${n} shipping USA`,
  (n) => `${n} purity`,
  (n) => `${n} 99% purity`,
  (n) => `${n} high purity`,
  (n) => `high purity ${n}`,
  (n) => `${n} purity test`,
  (n) => `${n} HPLC purity`,
  (n) => `${n} HPLC tested`,
  (n) => `${n} mass spectrometry tested`,
  (n) => `${n} third party tested`,
  (n) => `third party tested ${n}`,
  (n) => `${n} lab tested`,
  (n) => `lab tested ${n}`,
  (n) => `${n} tested peptide`,
  (n) => `${n} COA`,
  (n) => `${n} COA available`,
  (n) => `${n} certificate of analysis`,
  (n) => `${n} batch COA`,
  (n) => `${n} batch number`,
  (n) => `${n} lab report`,
  (n) => `${n} lab results`,
  (n) => `${n} test results`,
  (n) => `${n} quality control`,
  (n) => `${n} verified purity`,
  (n) => `${n} research grade`,
  (n) => `research grade ${n}`,
  (n) => `${n} laboratory grade`,
  (n) => `${n} vial`,
  (n) => `${n} vials`,
  (n) => `${n} lyophilized powder`,
  (n) => `lyophilized ${n}`,
  (n) => `${n} powder`,
  (n) => `${n} peptide vial`,
  (n) => `${n} storage`,
  (n) => `${n} storage guidelines`,
  (n) => `${n} handling`,
  (n) => `${n} reconstitution`,
  (n) => `${n} solubility`,
  (n) => `${n} stability`,
  (n) => `${n} molecular weight`,
  (n) => `${n} molecular formula`,
  (n) => `${n} sequence`,
  (n) => `${n} specifications`,
  (n) => `${n} data sheet`,
  (n) => `${n} research overview`,
  (n) => `${n} research studies`,
  (n) => `${n} research information`,
  (n) => `${n} research guide`,
  (n) => `${n} FAQ`,
  (n) => `what is ${n}`,
  (n) => `${n} explained`,
  (n) => `where to buy ${n}`,
  (n) => `where to buy ${n} online`,
  (n) => `where to buy ${n} USA`,
  (n) => `how to buy ${n}`,
  (n) => `best place to buy ${n}`,
  (n) => `best ${n} online`,
  (n) => `${n} online store`,
  (n) => `${n} shop online`,
  (n) => `${n} buy now`,
  (n) => `${n} in stock`,
  (n) => `${n} available online`,
  (n) => `${n} peptide company`,
  (n) => `${n} peptide supplier USA`,
  (n) => `${n} research peptide company`,
  (n) => `${n} reviews`,
];

/** Templates applied to the strength-qualified name, e.g. "bpc-157 5mg". */
const STRENGTH_TEMPLATES: ((n: string) => string)[] = [
  (n) => `${n}`,
  (n) => `buy ${n}`,
  (n) => `buy ${n} online`,
  (n) => `${n} for sale`,
  (n) => `${n} price`,
  (n) => `${n} vial`,
  (n) => `${n} COA`,
  (n) => `${n} peptide`,
  (n) => `${n} research peptide`,
  (n) => `order ${n}`,
  (n) => `${n} USA`,
  (n) => `${n} purity`,
];

/** Templates applied to the research area / classification, e.g. "GLP-1 agonist". */
const CATEGORY_TEMPLATES: ((c: string) => string)[] = [
  (c) => `${c} research peptides`,
  (c) => `${c} peptides for sale`,
  (c) => `buy ${c} peptides`,
  (c) => `${c} peptide supplier`,
  (c) => `${c} research chemicals`,
  (c) => `${c} peptides with COA`,
  (c) => `${c} peptides USA`,
];

const clean = (s: string) => s.replace(/\s+/g, " ").trim();

/**
 * Build the full expanded keyword list for one product. Callers merge this with
 * their existing keywords; de-duplication is case-insensitive.
 */
export function buildExpandedKeywords(input: {
  shortName: string;
  strengthDisplay?: string;
  category?: string;
  researchArea?: string;
  classification?: string;
  aliases?: string[];
}): string[] {
  const names = [input.shortName, ...(input.aliases ?? [])]
    .filter(Boolean)
    .map((n) => clean(n.toLowerCase()));

  const out: string[] = [];

  for (const name of names) {
    for (const t of NAME_TEMPLATES) out.push(clean(t(name)));
    if (input.strengthDisplay) {
      const withStrength = clean(`${name} ${input.strengthDisplay.toLowerCase()}`);
      for (const t of STRENGTH_TEMPLATES) out.push(clean(t(withStrength)));
    }
  }

  const cats = [input.category, input.researchArea, input.classification]
    .filter((c): c is string => Boolean(c))
    .map((c) => clean(c.toLowerCase()));
  for (const c of new Set(cats)) {
    for (const t of CATEGORY_TEMPLATES) out.push(clean(t(c)));
  }

  return dedupeKeywords([...out, ...GLOBAL_RESEARCH_KEYWORDS]);
}

/** Case-insensitive, order-preserving de-duplication. */
export function dedupeKeywords(list: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of list) {
    const value = clean(raw ?? "");
    if (!value) continue;
    const key = value.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(value);
  }
  return out;
}
