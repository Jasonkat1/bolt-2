/**
 * Compound monographs — DERIVED from the existing product registry.
 *
 * No compound facts are authored here. Every identifier shown on a monograph
 * (formula, weight, sequence, form, lot purity, COA link) is read from
 * src/data/productLandingRegistry.ts, which itself derives from the catalog.
 * Where a field does not exist in those records the monograph omits it or
 * renders "Not provided" — nothing is inferred or invented.
 */
import { PRODUCT_LANDING_PAGES } from "@/data/productLandingRegistry";
import type { LibraryCategory, LibraryFact, ResearchLibraryEntry } from "./types";

const PUBLISHED = "2026-09-07";

const pubmed = (term: string) =>
  `https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(term)}`;
const pubchem = (term: string) =>
  `https://pubchem.ncbi.nlm.nih.gov/#query=${encodeURIComponent(term)}`;

/** Catalog category -> library taxonomy. Explicit, never guessed at runtime. */
const CATEGORY_BY_SLUG: Record<string, LibraryCategory> = {
  retatrutide: "GLP-1 & Metabolic",
  tirzepatide: "GLP-1 & Metabolic",
  "aod-9604": "GLP-1 & Metabolic",
  "mots-c": "GLP-1 & Metabolic",
  "5-amino-1mq": "Small Molecules",
  aicar: "Small Molecules",
  "slu-pp-322": "Small Molecules",
  "nad-plus": "Small Molecules",
  epithalon: "Bioregulators",
  testagen: "Bioregulators",
  thymalin: "Bioregulators",
  vilon: "Bioregulators",
  "cjc-1295-ipamorelin": "Peptide Blends",
  hcg: "Other Research Materials",
  hmg: "Other Research Materials",
  hgh: "Other Research Materials",
};

/** Compounds whose identity is unambiguous enough to cite an external index. */
const REFERENCE_TERMS: Record<string, string> = {
  retatrutide: "retatrutide",
  tirzepatide: "tirzepatide",
  "bpc-157": "BPC 157",
  "tb-500": "thymosin beta 4",
  "ghk-cu": "GHK-Cu copper tripeptide",
  semax: "Semax peptide",
  selank: "Selank peptide",
  epithalon: "epitalon peptide",
  "ss-31": "elamipretide",
  "ll-37": "LL-37 cathelicidin",
  kpv: "KPV tripeptide",
  vip: "vasoactive intestinal peptide",
  "mots-c": "MOTS-c",
  "aod-9604": "AOD-9604",
  aicar: "AICAR AMPK",
  "5-amino-1mq": "nicotinamide N-methyltransferase inhibitor",
  "pt-141": "bremelanotide",
  "melanotan-1": "afamelanotide",
  "melanotan-2": "melanotan II",
  "thymosin-alpha-1": "thymosin alpha 1",
  tesamorelin: "tesamorelin",
  "cjc-1295-ipamorelin": "CJC-1295 ipamorelin",
  dsip: "delta sleep inducing peptide",
  "ara-290": "ARA 290 cibinetide",
  kisspeptin: "kisspeptin 10",
  dihexa: "dihexa peptide",
  "pnc-27": "PNC-27 peptide",
  "nad-plus": "nicotinamide adenine dinucleotide",
  hcg: "human chorionic gonadotropin",
  hmg: "human menopausal gonadotropin",
  thymalin: "thymalin peptide",
  vilon: "Vilon peptide bioregulator",
  testagen: "peptide bioregulator Khavinson",
  "slu-pp-322": "SLU-PP-332 ERR agonist",
};

const isNotProvided = (v?: string) =>
  !v || /^n\/?a$/i.test(v.trim()) || /not provided/i.test(v);

function factList(p: (typeof PRODUCT_LANDING_PAGES)[number]): LibraryFact[] {
  const facts: LibraryFact[] = [
    { label: "Canonical name", value: p.shortName },
    { label: "Compound class", value: p.classification || "Not provided" },
  ];
  if (!isNotProvided(p.molecularFormula))
    facts.push({ label: "Molecular formula", value: p.molecularFormula! });
  if (!isNotProvided(p.molecularWeight))
    facts.push({ label: "Molecular weight", value: p.molecularWeight! });
  if (!isNotProvided(p.sequence)) facts.push({ label: "Sequence", value: p.sequence! });
  if (!isNotProvided(p.form)) facts.push({ label: "Physical form", value: p.form! });
  if (!isNotProvided(p.storage))
    facts.push({ label: "Recorded storage condition", value: p.storage! });
  if (!isNotProvided(p.batchNumber))
    facts.push({ label: "Documented lot", value: p.batchNumber! });
  if (!isNotProvided(p.hplcPurity)) {
    facts.push({
      label: "Lot purity (HPLC)",
      value: p.hplcPurity!,

      ...(p.coaUrl ? { href: p.coaUrl } : {}),
    });
  }
  facts.push({ label: "CAS number", value: "Not provided" });
  return facts;
}

function buildEntry(p: (typeof PRODUCT_LANDING_PAGES)[number]): ResearchLibraryEntry {
  const name = p.shortName;
  const category = CATEGORY_BY_SLUG[p.slug] ?? "Research Peptides";
  const isSmallMolecule = category === "Small Molecules";
  const hasSequence = !isNotProvided(p.sequence);
  const term = REFERENCE_TERMS[p.slug];

  const summary = `${name} is supplied by Amino Fuel Labs as ${
    isNotProvided(p.form) ? "laboratory research material" : p.form.toLowerCase()
  } and is classified in catalog records as ${p.classification || "a research compound"}. This reference page collects the molecular identifiers, analytical documentation, and laboratory handling context recorded for the material. For laboratory research use only.`;

  const sections = [
    {
      heading: `What is ${name}?`,
      paragraphs: [
        `${name} is a research material listed in the Amino Fuel Labs catalog under the ${p.category} research area and classified as ${p.classification || "a research compound"}. It is supplied in dried form for laboratory work and is not a finished pharmaceutical product.`,
        `This page describes only what Amino Fuel Labs records establish about the material: its recorded identifiers, the analytical documentation issued for its lot, and general laboratory handling considerations. It does not describe use in people or animals and contains no dosing information.`,
      ],
    },
    {
      heading: "Structure and classification",
      paragraphs: [
        isSmallMolecule
          ? `${name} is classified as a non-peptide research compound. Records list ${
              isNotProvided(p.molecularFormula) ? "no molecular formula" : `the molecular formula ${p.molecularFormula}`
            }${
              isNotProvided(p.molecularWeight) ? "" : ` and a molecular weight of ${p.molecularWeight}`
            }.`
          : `${name} is classified as a peptide research material. Records list ${
              isNotProvided(p.molecularFormula) ? "no molecular formula" : `the molecular formula ${p.molecularFormula}`
            }${
              isNotProvided(p.molecularWeight) ? "" : ` and a molecular weight of ${p.molecularWeight}`
            }.`,
        hasSequence
          ? `The sequence recorded for this material is ${p.sequence}. Sequence information is what allows a calculated mass to be compared against an observed mass during identity confirmation.`
          : `No amino-acid sequence is recorded for this material, so the sequence field is shown as not provided rather than estimated.`,
        `No CAS registry number is recorded in Amino Fuel Labs documentation for this item, so that field is left as not provided.`,
      ],
    },
    {
      heading: "Published research context",
      paragraphs: term
        ? [
            `Literature relating to ${name} is indexed in public scientific databases. The references below link to those indexes so the primary sources can be reviewed directly rather than summarized second-hand.`,
            `Evidence levels differ substantially across this class of material. Much of the available work is in-vitro or animal research, and preliminary findings in those systems are not evidence of an effect in people. Amino Fuel Labs makes no efficacy claim for this material and does not present it as approved or safe for any use beyond laboratory research.`,
          ]
        : [
            `Amino Fuel Labs does not hold verified primary references for this specific catalog item, so no citation list is presented rather than linking sources that may describe a different compound.`,
            `Where published work exists for a material of this classification, evidence levels vary and preliminary findings are not evidence of an effect in people.`,
          ],
    },
    {
      heading: "Analytical characterization",
      paragraphs: [
        isNotProvided(p.hplcPurity)
          ? `No chromatographic purity value is recorded for a lot of this item in the documentation available here, so no purity figure is displayed.`
          : `Documentation issued for lot ${p.batchNumber} reports a chromatographic purity of ${p.hplcPurity}. That figure describes the tested lot under the stated method and does not extend to any other lot.`,
        `Identity and purity are separate analytical questions. Chromatographic separation reports relative composition among detected peaks, while mass measurement supports the identity assignment. Neither method establishes sterility, endotoxin status, or fitness for any application.`,
      ],
    },
    {
      heading: "Laboratory handling and storage considerations",
      paragraphs: [
        isNotProvided(p.storage)
          ? `No storage condition is recorded for this item here; the condition stated on the documentation issued for a specific lot is the applicable reference.`
          : `The storage condition recorded for this material is: ${p.storage}. Conditions stated on a specific lot's documentation take precedence over general guidance.`,
        `Dried material is hygroscopic. Allowing a cold vial to reach ambient temperature before the closure is broken limits condensation onto the cake, and limiting light exposure and headspace time reduces avoidable degradation. These are laboratory handling considerations only and are not preparation instructions.`,
      ],
    },
  ];

  const faqs = [
    {
      q: `What type of research material is ${name}?`,
      a: `Catalog records classify it as ${p.classification || "a research compound"} within the ${p.category} research area, supplied as ${isNotProvided(p.form) ? "dried laboratory material" : p.form.toLowerCase()}.`,
    },
    {
      q: `Is ${name} a peptide or a small molecule?`,
      a: isSmallMolecule
        ? `It is classified as a non-peptide research compound rather than a peptide.`
        : `It is classified as a peptide research material${hasSequence ? ", and an amino-acid sequence is recorded for it" : ", though no sequence is recorded in the documentation shown here"}.`,
    },
    {
      q: `What molecular identifiers are verified for ${name}?`,
      a: [
        isNotProvided(p.molecularFormula) ? null : `molecular formula ${p.molecularFormula}`,
        isNotProvided(p.molecularWeight) ? null : `molecular weight ${p.molecularWeight}`,
        hasSequence ? "a recorded sequence" : null,
      ]
        .filter(Boolean)
        .join(", ")
        ? `Records list ${[
            isNotProvided(p.molecularFormula) ? null : `molecular formula ${p.molecularFormula}`,
            isNotProvided(p.molecularWeight) ? null : `molecular weight ${p.molecularWeight}`,
            hasSequence ? "a recorded amino-acid sequence" : null,
          ]
            .filter(Boolean)
            .join(", ")}. No CAS number is recorded, so that field is shown as not provided.`
        : `No molecular identifiers are recorded for this item, so those fields are shown as not provided.`,
    },
    {
      q: "How is identity or purity evaluated analytically?",
      a: "Purity is evaluated by chromatographic separation reported as area percent under a stated method, and identity is supported by mass measurement compared against the calculated mass. Both results apply to the tested lot only.",
    },
    {
      q: "How should unopened lyophilized material be stored in a laboratory?",
      a: isNotProvided(p.storage)
        ? "Follow the condition stated on the documentation issued for the specific lot in hand."
        : `The condition recorded for this material is: ${p.storage}. The lot's own documentation governs where it differs.`,
    },
    {
      q: "Is a lot-specific Certificate of Analysis available?",
      a: isNotProvided(p.hplcPurity)
        ? "No lot analytical result is displayed for this item here. Lot documentation that exists is linked from the Lab Reports section."
        : `Yes. Documentation for lot ${p.batchNumber} is linked from the verified-facts table above and from the Lab Reports section.`,
    },
    {
      q: "Is this material approved for any use beyond laboratory research?",
      a: "No. It is supplied strictly as laboratory research material. It is not approved, not intended to diagnose, treat, cure, or prevent disease, and not for consumption of any kind.",
    },
  ];

  const references = term
    ? [
        {
          title: `PubMed — indexed literature for ${name}`,
          publisher: "National Library of Medicine",
          url: pubmed(term),
        },
        {
          title: `PubChem — chemical records matching ${name}`,
          publisher: "National Center for Biotechnology Information",
          url: pubchem(term),
        },
      ]
    : [];

  return {
    slug: p.slug,
    title: `${name} Research Reference`,
    h1: name,
    contentType: "compound",
    category,
    synonyms: [p.shortName, p.name, p.displayName].filter(
      (v, i, a) => Boolean(v) && a.indexOf(v) === i
    ) as string[],
    summary,
    productSlug: p.slug,
    facts: factList(p),
    sections,
    faqs,
    references,
    relatedSlugs: [],
    publishedAt: PUBLISHED,
    updatedAt: PUBLISHED,
    status: "published",
  };
}

export const LIBRARY_COMPOUNDS: ResearchLibraryEntry[] = PRODUCT_LANDING_PAGES.filter(
  (p) => p.isIndexable && p.landingPageEnabled
).map(buildEntry);
