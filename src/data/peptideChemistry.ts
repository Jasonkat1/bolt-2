/**
 * Chemical identity data for /buy/:slug landing pages.
 *
 * Purpose: search engines and AI answer engines match a product page to a
 * chemical entity through its registry identifiers (CAS), synonyms and
 * physical properties. Competitor buy pages that rank for
 * "<peptide> CAS number", "<peptide> molecular weight" and
 * "<peptide> sequence" queries publish this table on the product page.
 *
 * Only publicly documented, verifiable values are listed here. Any peptide
 * without a well-established public identifier is intentionally omitted
 * rather than guessed — omitted fields simply do not render.
 */

export interface PeptideChemistry {
  /** CAS Registry Number of the parent compound. */
  casNumber?: string;
  /** Alternate names / research code names used in the literature. */
  synonyms?: string[];
  /** Residue count for peptide chains. */
  aminoAcidCount?: number;
  /** Solubility note for laboratory reconstitution. */
  solubility?: string;
}

const DEFAULT_SOLUBILITY =
  "Soluble in bacteriostatic water; consult the lot-matched COA for solvent recommendations.";

export const PEPTIDE_CHEMISTRY: Record<string, PeptideChemistry> = {
  "bpc-157": {
    casNumber: "137525-51-0",
    synonyms: ["Body Protection Compound 157", "PL 14736", "Pentadecapeptide BPC 157"],
    aminoAcidCount: 15,
  },
  "tb-500": {
    casNumber: "77591-33-4",
    synonyms: ["Thymosin beta-4", "Tβ4"],
    aminoAcidCount: 43,
  },
  retatrutide: {
    casNumber: "2381089-83-2",
    synonyms: ["LY3437943", "GGG tri-agonist"],
    aminoAcidCount: 39,
  },
  tirzepatide: {
    casNumber: "2023788-19-2",
    synonyms: ["LY3298176", "GIP/GLP-1 dual agonist"],
    aminoAcidCount: 39,
  },
  "ghk-cu": {
    casNumber: "89030-95-5",
    synonyms: ["Copper tripeptide-1", "Glycyl-L-histidyl-L-lysine copper"],
    aminoAcidCount: 3,
  },
  "aod-9604": {
    casNumber: "221231-10-3",
    synonyms: ["hGH fragment 176-191", "AOD9604"],
    aminoAcidCount: 16,
  },
  "pt-141": {
    casNumber: "189691-06-3",
    synonyms: ["Bremelanotide", "PT-141"],
    aminoAcidCount: 7,
  },
  "melanotan-1": {
    casNumber: "75921-69-6",
    synonyms: ["Afamelanotide", "MT-1", "[Nle4, D-Phe7]-α-MSH"],
    aminoAcidCount: 13,
  },
  "melanotan-2": {
    casNumber: "121062-08-6",
    synonyms: ["MT-2", "Melanotan II"],
    aminoAcidCount: 7,
  },
  epithalon: {
    casNumber: "307297-39-8",
    synonyms: ["Epitalon", "Epithalamin tetrapeptide", "AEDG"],
    aminoAcidCount: 4,
  },
  selank: {
    casNumber: "129954-34-3",
    synonyms: ["TP-7", "Tuftsin analogue"],
    aminoAcidCount: 7,
  },
  semax: {
    casNumber: "80714-61-0",
    synonyms: ["ACTH (4-10) analogue", "Met-Glu-His-Phe-Pro-Gly-Pro"],
    aminoAcidCount: 7,
  },
  "mots-c": {
    casNumber: "1627580-64-7",
    synonyms: ["Mitochondrial ORF of the 12S rRNA type-c"],
    aminoAcidCount: 16,
  },
  "5-amino-1mq": {
    casNumber: "42464-96-0",
    synonyms: ["5-Amino-1-methylquinolinium", "NNMT inhibitor"],
  },
  tesamorelin: {
    casNumber: "218949-48-5",
    synonyms: ["TH9507", "Trans-3-hexenoyl-GRF(1-44)"],
    aminoAcidCount: 44,
  },
  kpv: {
    casNumber: "67727-97-3",
    synonyms: ["α-MSH (11-13)", "Lys-Pro-Val"],
    aminoAcidCount: 3,
  },
  "ll-37": {
    casNumber: "154947-66-7",
    synonyms: ["Cathelicidin LL-37", "hCAP-18 fragment"],
    aminoAcidCount: 37,
  },
  "ss-31": {
    casNumber: "736992-21-5",
    synonyms: ["Elamipretide", "MTP-131", "Bendavia"],
    aminoAcidCount: 4,
  },
  "ara-290": {
    casNumber: "1208243-50-8",
    synonyms: ["Cibinetide", "Helix B surface peptide"],
    aminoAcidCount: 11,
  },
  "thymosin-alpha-1": {
    casNumber: "62304-98-7",
    synonyms: ["Tα1", "Thymalfasin"],
    aminoAcidCount: 28,
  },
  vip: {
    casNumber: "37221-79-7",
    synonyms: ["Vasoactive intestinal peptide", "VIP (human)"],
    aminoAcidCount: 28,
  },
  dsip: {
    casNumber: "62568-57-4",
    synonyms: ["Delta sleep-inducing peptide"],
    aminoAcidCount: 9,
  },
  kisspeptin: {
    casNumber: "374675-21-5",
    synonyms: ["Kisspeptin-10", "Metastin (45-54)"],
    aminoAcidCount: 10,
  },
  dihexa: {
    casNumber: "1401708-83-5",
    synonyms: ["N-hexanoic-Tyr-Ile-(6) aminohexanoic amide", "PNB-0408"],
  },
  aicar: {
    casNumber: "2627-69-2",
    synonyms: ["Acadesine", "AICA ribonucleotide"],
  },
  "nad-plus": {
    casNumber: "53-84-9",
    synonyms: ["Nicotinamide adenine dinucleotide", "β-NAD+"],
  },
  hgh: {
    casNumber: "12629-01-5",
    synonyms: ["Somatropin", "Human growth hormone (rDNA origin)"],
    aminoAcidCount: 191,
  },
  hcg: {
    casNumber: "9002-11-3",
    synonyms: ["Human chorionic gonadotropin"],
  },
  hmg: {
    casNumber: "9002-68-0",
    synonyms: ["Menotropins", "Human menopausal gonadotropin"],
  },
  "cjc-1295-ipamorelin": {
    casNumber: "863288-34-0 (CJC-1295 no-DAC) · 170851-70-4 (Ipamorelin)",
    synonyms: ["Mod GRF (1-29) + Ipamorelin blend", "CJC-1295 DAC-free blend"],
  },
  vilon: {
    synonyms: ["Lys-Glu dipeptide", "L-lysyl-L-glutamic acid"],
    aminoAcidCount: 2,
  },
  testagen: {
    synonyms: ["Lys-Glu-Asp-Ser tetrapeptide"],
    aminoAcidCount: 4,
  },
  "pnc-27": {
    synonyms: ["p53-derived HDM-2 binding peptide"],
    aminoAcidCount: 32,
  },
  thymalin: {
    synonyms: ["Thymus polypeptide complex"],
  },
};

export function getPeptideChemistry(slug: string): PeptideChemistry | undefined {
  const entry = PEPTIDE_CHEMISTRY[slug] ?? {};
  return { solubility: DEFAULT_SOLUBILITY, ...entry };
}

