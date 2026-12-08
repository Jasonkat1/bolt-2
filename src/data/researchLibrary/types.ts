/**
 * Research Library — typed content model.
 *
 * The library is additive editorial content. It never redefines catalog data:
 * compound facts are read from the existing product registry so a monograph can
 * only display values that already exist in Amino Fuel Labs records.
 */

export type LibraryContentType = "compound" | "comparison" | "guide";

export type LibraryCategory =
  | "Comparisons"
  | "Lab Guides"
  | "GLP-1 & Metabolic"
  | "Research Peptides"
  | "Peptide Blends"
  | "Bioregulators"
  | "Small Molecules"
  | "Other Research Materials";

export const LIBRARY_FILTERS: Array<"All" | LibraryCategory> = [
  "All",
  "Comparisons",
  "Lab Guides",
  "GLP-1 & Metabolic",
  "Research Peptides",
  "Peptide Blends",
  "Bioregulators",
  "Small Molecules",
  "Other Research Materials",
];

export interface LibraryFact {
  label: string;
  value: string;
  /** Optional link (e.g. a lot-specific COA that already exists in records). */
  href?: string;
}

export interface LibrarySection {
  heading: string;
  paragraphs?: string[];
  list?: string[];
}

export interface LibraryFaq {
  q: string;
  a: string;
}

export interface LibraryReference {
  title: string;
  publisher: string;
  url: string;
}

export interface LibraryTable {
  /** First column is the attribute label column. */
  columns: string[];
  rows: string[][];
}

export interface ResearchLibraryEntry {
  slug: string;
  title: string;
  /** Canonical H1 (defaults to title when omitted). */
  h1?: string;
  contentType: LibraryContentType;
  category: LibraryCategory;
  synonyms: string[];
  summary: string;
  /** Canonical catalog slug (/buy/:productSlug) when an active product exists. */
  productSlug?: string;
  facts: LibraryFact[];
  table?: LibraryTable;
  sections: LibrarySection[];
  faqs: LibraryFaq[];
  references: LibraryReference[];
  relatedSlugs: string[];
  publishedAt: string;
  updatedAt: string;
  status: "published" | "draft";
}

export const LIBRARY_BASE_PATH = "/learn";

export const RESEARCH_USE_DISCLAIMER =
  "Research use only. The information in this library is educational and is not medical advice. Products are not intended to diagnose, treat, cure, or prevent disease.";
