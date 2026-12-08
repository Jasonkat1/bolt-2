/**
 * Owner-approved product search descriptions.
 *
 * Two wording families live here, and both are owner decisions:
 *  - Eight products (retatrutide, tirzepatide, bpc-157, tb-500, ghk-cu,
 *    tesamorelin, mots-c, kpv) use the Nov 2, 2026 metadata review wording,
 *    which states sizes and research context without an unqualified shipping
 *    promise or a single purity figure shared across lots.
 *  - Every other product uses the owner's HGH layout (Nov 1, 2026): name,
 *    size, price, lot HPLC purity, COA, shipping.
 *
 * The HGH entry is the owner's exact wording and must never be rewritten.
 * Keep sizes/prices/purity in sync with the catalog.
 */
type Meta = Record<string, unknown> & { name?: string; property?: string; content?: unknown };

// Non-peptide research materials keep their accurate classification.
const PRODUCT_CLASSIFICATIONS: Record<string, string> = {
  "5-amino-1mq": "compound",
  aicar: "compound",
  dihexa: "peptidomimetic",
  hcg: "hormone",
  hgh: "protein",
  hmg: "hormone",
  "nad-plus": "coenzyme",
  "slu-pp-322": "compound",
};

const PRODUCT_NAMES: [string, string][] = [
  ["5-amino-1mq", "5-Amino-1MQ"],
  ["aicar", "AICAR"],
  ["aod-9604", "AOD-9604"],
  ["ara-290", "ARA-290"],
  ["bpc-157", "BPC-157"],
  ["cjc-1295-ipamorelin", "CJC-1295 / Ipamorelin"],
  ["dihexa", "Dihexa"],
  ["dsip", "DSIP"],
  ["epithalon", "Epithalon"],
  ["fox04-dri", "FOXO4-DRI"],
  ["ghk-cu", "GHK-Cu"],
  ["hcg", "HCG"],
  ["hgh", "HGH (7 Vials)"],
  ["hmg", "HMG"],
  ["kisspeptin", "Kisspeptin"],
  ["kpv", "KPV"],
  ["ll-37", "LL-37"],
  ["melanotan-1", "Melanotan-1"],
  ["melanotan-2", "Melanotan-2"],
  ["mots-c", "MOTS-C"],
  ["nad-plus", "NAD+"],
  ["pnc-27", "PNC-27"],
  ["pt-141", "PT-141"],
  ["retatrutide", "Retatrutide"],
  ["selank", "Selank"],
  ["semax", "Semax"],
  ["slu-pp-322", "SLU-PP-332"],
  ["ss-31", "SS-31"],
  ["tb-500", "TB-500"],
  ["tesamorelin", "Tesamorelin"],
  ["testagen", "Testagen"],
  ["thymalin", "Thymalin"],
  ["thymosin-alpha-1", "Thymosin Alpha-1"],
  ["tirzepatide", "Tirzepatide"],
  ["vilon", "Vilon"],
  ["vip", "VIP"],
 ];

const PRODUCT_DESCRIPTION_TEXT: Record<string, string> = {
  "5-amino-1mq": "5-Amino-1MQ for sale: 10mg & 50mg lyophilized vials, from $60, 99.35% HPLC purity with a lot-matched third-party COA. Same-day US shipping.",
  "aicar": "AICAR for sale: 50mg lyophilized vial, $60, 99.42% HPLC purity with a lot-matched third-party COA. Same-day US shipping.",
  "aod-9604": "AOD-9604 for sale: 10mg lyophilized vial, $75, 99.34% HPLC purity with a lot-matched third-party COA. Same-day US shipping.",
  "ara-290": "ARA-290 for sale: 10mg lyophilized vial, $70, 99.24% HPLC purity with a lot-matched third-party COA. Same-day US shipping.",
  "bpc-157": "Explore BPC-157 10mg research peptide from Amino Fuel Labs. View current pricing, product specifications and lot-matched COAs. Laboratory use only.",
  "cjc-1295-ipamorelin": "CJC-1295 / Ipamorelin for sale: 10mg/5mg blend vial, $85, 99.41% HPLC purity with a lot-matched third-party COA. Same-day US shipping.",
  "dihexa": "Dihexa for sale: 10mg lyophilized vial, $85, 99.24% HPLC purity with a lot-matched third-party COA. Same-day US shipping.",
  "dsip": "DSIP for sale: 15mg lyophilized vial, $60, 99.15% HPLC purity with a lot-matched third-party COA. Same-day US shipping.",
  "epithalon": "Epithalon for sale: 10mg & 50mg lyophilized vials, from $50, 99.52% HPLC purity with a lot-matched third-party COA. Same-day US shipping.",
  "fox04-dri": "FOXO4-DRI for sale: 10mg lyophilized vial, $190, 99.24% HPLC purity with a lot-matched third-party COA. Same-day US shipping.",
  "ghk-cu": "Explore GHK-Cu 100mg copper peptide from Amino Fuel Labs. Check current pricing, product specifications and lot-matched COAs. Laboratory use only.",
  "hcg": "HCG for sale: 10,000 IU lyophilized vial, $130, 99.34% HPLC purity with a lot-matched third-party COA. Same-day US shipping.",
  "hgh": "HGH 191aa for sale: 210IU kit of seven 30IU vials, $800, 99.5% HPLC purity with a lot-matched third-party COA. Same-day US shipping.",
  "hmg": "HMG for sale: 75IU lyophilized vial, $60, 99.12% HPLC purity with a lot-matched third-party COA. Same-day US shipping.",
  "kisspeptin": "Kisspeptin for sale: 10mg lyophilized vial, $60, 99.42% HPLC purity with a lot-matched third-party COA. Same-day US shipping.",
  "kpv": "View KPV 10mg research peptide from Amino Fuel Labs. Review current pricing, product specifications and lot-matched COAs. Laboratory research use only.",
  "ll-37": "LL-37 for sale: 10mg lyophilized vial, $60, 99.24% HPLC purity with a lot-matched third-party COA. Same-day US shipping.",
  "melanotan-1": "Melanotan-1 for sale: 10mg lyophilized vial, $55, 99.32% HPLC purity with a lot-matched third-party COA. Same-day US shipping.",
  "melanotan-2": "Melanotan-2 for sale: 10mg lyophilized vial, $55, 99.41% HPLC purity with a lot-matched third-party COA. Same-day US shipping.",
  "mots-c": "Explore MOTS-C research peptide in 10mg and 40mg vials. Compare current prices and lot-specific COAs at Amino Fuel Labs. Laboratory research use only.",
  "nad-plus": "NAD+ for sale: 500mg lyophilized vial, $115, 99.52% HPLC purity with a lot-matched third-party COA. Same-day US shipping.",
  "pnc-27": "PNC-27 for sale: 10mg lyophilized vial, $130, 99.42% HPLC purity with a lot-matched third-party COA. Same-day US shipping.",
  "pt-141": "PT-141 for sale: 10mg lyophilized vial, $60, 99.21% HPLC purity with a lot-matched third-party COA. Same-day US shipping.",
  "retatrutide": "Retatrutide Peptide in 10mg, 30mg and 50mg vials. 99%+ purity. Lot-matched COAs, Free US Shipping. Laboratory use only.",
  "selank": "Selank for sale: 10mg lyophilized vial, $60, 99.42% HPLC purity with a lot-matched third-party COA. Same-day US shipping.",
  "semax": "Semax for sale: 10mg lyophilized vial, $60, 99.51% HPLC purity with a lot-matched third-party COA. Same-day US shipping.",
  "slu-pp-322": "SLU-PP-332 for sale: 10mg lyophilized vial, $70, 99.32% HPLC purity with a lot-matched third-party COA. Same-day US shipping.",
  "ss-31": "SS-31 for sale: 10mg lyophilized vial, $65, 99.52% HPLC purity with a lot-matched third-party COA. Same-day US shipping.",
  "tb-500": "View TB-500 10mg research peptide at Amino Fuel Labs. Review current pricing, product specifications and lot-specific COAs. Laboratory research use only.",
  "tesamorelin": "View Tesamorelin 10mg research peptide at Amino Fuel Labs. Review current pricing, product specifications and lot-matched COAs. Laboratory use only.",
  "testagen": "Testagen for sale: 20mg lyophilized vial, $75, 99.32% HPLC purity with a lot-matched third-party COA. Same-day US shipping.",
  "thymalin": "Thymalin for sale: 10mg lyophilized vial, $60, 99.24% HPLC purity with a lot-matched third-party COA. Same-day US shipping.",
  "thymosin-alpha-1": "Thymosin Alpha-1 for sale: 10mg lyophilized vial, $80, 99.42% HPLC purity with a lot-matched third-party COA. Same-day US shipping.",
  "tirzepatide": "Explore Tirzepatide research peptide in 10mg and 30mg vials. View current prices and lot-matched COAs at Amino Fuel Labs. Laboratory research use only.",
  "vilon": "Vilon for sale: 20mg lyophilized vial, $60, 99.31% HPLC purity with a lot-matched third-party COA. Same-day US shipping.",
  "vip": "VIP for sale: 10mg lyophilized vial, $70, 99.43% HPLC purity with a lot-matched third-party COA. Same-day US shipping.",
};

const PRODUCT_DESCRIPTIONS = new Map(
  PRODUCT_NAMES.map(([slug, name]) => [
    slug,
    Object.freeze({
      description: PRODUCT_DESCRIPTION_TEXT[slug] ??
        `${name} — research-grade ${PRODUCT_CLASSIFICATIONS[slug] ?? "peptide"}, third-party tested with COA available. Same-day US shipping.`,
    }),
  ]),
);

export const AUDITED_PRODUCT_SLUGS = Object.freeze(
  PRODUCT_NAMES.map(([slug]) => slug),
);

export function getProductDescription(slug: string, currentDescription: unknown): unknown {
  return PRODUCT_DESCRIPTIONS.get(slug)?.description ?? currentDescription;
}

const DESCRIPTION_TAGS: { name?: string; property?: string }[] = [
  { name: "description" },
  { property: "og:description" },
  { name: "twitter:description" }
];

function descriptionTagIndex(tag: Meta | null | undefined): number {
  if (!tag || typeof tag !== "object") return -1;

  const identifiers = [tag.name, tag.property]
    .filter((value): value is string => typeof value === "string")
    .map((value) => value.toLowerCase());

  return DESCRIPTION_TAGS.findIndex((definition) =>
    identifiers.includes(definition.name ?? definition.property ?? "")
  );
}

// For existing head builders returning { meta: [...], links: [...], ... }.
// If the framework uses another shape, integrate getProductDescription()
// directly into its existing description fields instead.
export function improveProductHead<H>(slug: string, head: H): H {
  const entry = PRODUCT_DESCRIPTIONS.get(slug);

  if (
    !entry ||
    !head ||
    typeof head !== "object" ||
    Array.isArray(head)
  ) {
    return head;
  }

  const meta = ((head as { meta?: unknown }).meta ?? []) as Meta[];

  if (!Array.isArray(meta)) return head;

  const seen = new Set<number>();
  const updated: Meta[] = [];

  for (const tag of meta) {
    const index = descriptionTagIndex(tag);

    if (index === -1) {
      updated.push(tag);
      continue;
    }

    if (seen.has(index)) continue;

    seen.add(index);

    const { name: _n, property: _p, content: _c, ...otherAttributes } = tag;
    void _n; void _p; void _c;

    updated.push({
      ...otherAttributes,
      ...DESCRIPTION_TAGS[index],
      content: entry.description
    });
  }

  DESCRIPTION_TAGS.forEach((definition, index) => {
    if (!seen.has(index)) {
      updated.push({
        ...definition,
        content: entry.description
      });
    }
  });

  return { ...head, meta: updated } as H;
}