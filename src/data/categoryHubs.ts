/**
 * Data-driven category hubs at /research-peptides/:category.
 *
 * Hubs are DERIVED from the existing product registry — no second product
 * database. A hub is only published when it resolves at least one active,
 * indexable product. Prices, strengths, stock state and COA links all come
 * from PRODUCT_LANDING_PAGES, so a catalog change updates every hub.
 */
import {
  PRODUCT_LANDING_PAGES,
  type ProductLandingEntry,
} from "@/data/productLandingRegistry";

export interface CategoryReference {
  label: string;
  href: string;
}

export interface CategoryHubDefinition {
  slug: string;
  /** Product ids that belong to this hub (parent products only). */
  productIds: number[];
  title: string;
  description: string;
  h1: string;
  intro: string;
  references: CategoryReference[];
  faqs: { q: string; a: string }[];
}

const DEFINITIONS: CategoryHubDefinition[] = [
  {
    slug: "metabolic",
    productIds: [7, 9, 11, 12, 14, 15, 34],
    title: "Metabolic Research Peptides | COA-Tested | Amino Fuel Labs",
    description:
      "Metabolic research peptides with lot-matched third-party COAs, HPLC purity documentation and per-vial strengths. Laboratory research use only.",
    h1: "Metabolic Research Peptides",
    intro:
      "This hub groups the compounds our catalog lists under metabolic research: incretin receptor agonists, mitochondrial-derived peptides and small-molecule metabolic modulators. Published work on these compounds is preclinical or clinical-trial literature; nothing on this page describes an outcome you should expect in a laboratory model. Each vial ships with a lot-specific Certificate of Analysis reporting reversed-phase HPLC purity and mass-spectrometry identity confirmation.",
    references: [
      { label: "Retatrutide vs Tirzepatide research comparison", href: "/retatrutide-vs-tirzepatide" },
      { label: "Retatrutide research guide", href: "/retatrutide-research-guide" },
      { label: "Research Library", href: "/learn" },
    ],
    faqs: [
      {
        q: "What does 'metabolic research peptide' mean on this page?",
        a: "It is a catalog grouping, not a claim. It marks compounds whose published laboratory literature concerns energy metabolism, glucose handling or mitochondrial function.",
      },
      {
        q: "Is a Certificate of Analysis available for these compounds?",
        a: "Yes. Every listed product links to a lot-specific COA reporting HPLC purity and mass-spectrometry identity for the lot printed on the vial.",
      },
      {
        q: "Can these products be used in people?",
        a: "No. All products in this category are supplied for laboratory research use only.",
      },
    ],
  },
  {
    slug: "recovery",
    productIds: [1, 2, 31, 100, 10, 21],
    title: "Recovery & Repair Research Peptides | Amino Fuel Labs",
    description:
      "Tissue-repair and recovery research peptides with lot-matched COAs, documented HPLC purity and listed vial strengths. For laboratory research use only.",
    h1: "Recovery and Tissue-Repair Research Peptides",
    intro:
      "Compounds grouped here appear in preclinical literature on tissue repair, extracellular matrix signalling, inflammatory pathways and sleep-related neuropeptides. The grouping reflects where the published research sits, not an effect claim. Lyophilised vials ship sealed with the lot documentation that matches the vial label.",
    references: [
      { label: "BPC-157 and TB-500 research comparison", href: "/bpc-157-and-tb-500-stack" },
      { label: "Reconstitution guide", href: "/reconstitution-guide" },
      { label: "Research Library", href: "/learn" },
    ],
    faqs: [
      {
        q: "How are these compounds supplied?",
        a: "As lyophilised powder in sealed single vials at the strengths listed on each product page, together with the lot-specific Certificate of Analysis.",
      },
      {
        q: "What testing is documented for this category?",
        a: "Reversed-phase HPLC purity and mass-spectrometry identity confirmation, reported per lot on the linked COA.",
      },
      {
        q: "Are administration instructions provided?",
        a: "No. These are laboratory research materials. We publish identity, purity, storage and handling documentation only.",
      },
    ],
  },
  {
    slug: "growth-hormone",
    productIds: [17, 32, 33],
    title: "Growth Hormone Research Peptides | COA-Tested Vials",
    description:
      "Growth hormone secretagogue and releasing-factor research peptides with lot-matched third-party COAs and listed vial strengths. Research use only.",
    h1: "Growth Hormone Research Peptides",
    intro:
      "This hub covers growth hormone-releasing factor analogues, secretagogue blends and related research fragments carried in the catalog. Literature for these compounds is drawn from preclinical models and published clinical studies; the page does not interpret those findings as expected results.",
    references: [
      { label: "Research Library", href: "/learn" },
      { label: "Peptide information", href: "/peptide-info" },
      { label: "Lab reports", href: "/lab-reports" },
    ],
    faqs: [
      {
        q: "Do blended vials list both components?",
        a: "Yes. Blend strengths are printed per component on the product page and on the lot Certificate of Analysis.",
      },
      {
        q: "Is stock status on this page live?",
        a: "Yes. Availability and price are read from the same product records used by the cart and checkout.",
      },
      {
        q: "Are these products for human use?",
        a: "No. They are laboratory research materials only.",
      },
    ],
  },
  {
    slug: "longevity",
    productIds: [20, 27, 47],
    title: "Longevity Research Peptides & Compounds | Amino Fuel Labs",
    description:
      "Longevity and cellular-senescence research compounds with lot-matched COAs, HPLC purity documentation and listed strengths. Laboratory research use only.",
    h1: "Longevity and Cellular Research Compounds",
    intro:
      "Compounds in this hub appear in published research on mitochondrial function, NAD+ metabolism and cellular senescence pathways. Much of that literature is in-vitro or animal work; the distinction is stated on each linked reference page rather than blurred into a benefit claim.",
    references: [
      { label: "FOXO4-DRI cellular senescence research", href: "/blog/foxo4-dri-peptide-research-cellular-senescence" },
      { label: "Research Library", href: "/learn" },
      { label: "Certificate of Analysis library", href: "/coa" },
    ],
    faqs: [
      {
        q: "Are the studies behind these compounds human trials?",
        a: "Mostly not. The published work is largely in-vitro and animal research; our reference pages label the study type for each citation.",
      },
      {
        q: "What purity is documented?",
        a: "Purity is reported per lot on the linked Certificate of Analysis rather than as a single sitewide figure.",
      },
      {
        q: "How should vials be stored?",
        a: "Storage conditions are printed on each product page and follow the lyophilised-peptide handling guidance in our reconstitution guide.",
      },
    ],
  },
  {
    slug: "immune",
    productIds: [24, 25, 26],
    title: "Immune Research Peptides | Lot-Matched COAs",
    description:
      "Immune-signalling and antimicrobial research peptides with lot-specific third-party COAs, HPLC purity data and listed vial strengths. Research use only.",
    h1: "Immune Signalling Research Peptides",
    intro:
      "This hub groups thymic peptides and host-defence peptides studied in immunology laboratories. Grouping reflects the subject matter of the published literature. Each product links to its own lot documentation and technical specification table.",
    references: [
      { label: "Research Library", href: "/learn" },
      { label: "Lab reports", href: "/lab-reports" },
      { label: "Peptide information", href: "/peptide-info" },
    ],
    faqs: [
      {
        q: "Is endotoxin testing reported?",
        a: "Endotoxin results are shown only where the uploaded Certificate of Analysis for that lot reports them.",
      },
      {
        q: "Are these sterile products?",
        a: "They are laboratory research chemicals. Any sterility or endotoxin data is limited to what the lot COA documents.",
      },
      {
        q: "Can I verify a vial lot number?",
        a: "Yes. The lot number on the vial matches the lot on the linked COA in our Certificate of Analysis library.",
      },
    ],
  },
  {
    slug: "cognitive",
    productIds: [18, 19, 42, 23],
    title: "Cognitive & Neuropeptide Research Compounds",
    description:
      "Neuropeptide and cognitive research compounds with lot-matched third-party COAs, documented HPLC purity and listed vial strengths. Research use only.",
    h1: "Cognitive and Neuropeptide Research Compounds",
    intro:
      "Compounds listed here are studied in neuroscience literature covering neurotrophic signalling, neuropeptide receptors and central nervous system models. The catalog grouping describes research context only and makes no cognitive performance claim.",
    references: [
      { label: "Research Library", href: "/learn" },
      { label: "Blog: peptide research education", href: "/blog" },
      { label: "Certificate of Analysis library", href: "/coa" },
    ],
    faqs: [
      {
        q: "What kind of studies are cited for these compounds?",
        a: "Predominantly animal and in-vitro neuroscience research. Study type is labelled on each reference page.",
      },
      {
        q: "Do these products include dosing guidance?",
        a: "No. We publish identity, purity, form, storage and handling data only.",
      },
      {
        q: "Is each strength documented separately?",
        a: "Yes. Where a compound is offered in more than one strength, each vial size carries its own lot documentation.",
      },
    ],
  },
  {
    slug: "melanocortin",
    productIds: [28, 29, 4],
    title: "Melanocortin Research Peptides | COA-Documented",
    description:
      "Melanocortin receptor research peptides with lot-matched third-party COAs, HPLC purity documentation and listed vial strengths. Laboratory research use only.",
    h1: "Melanocortin Receptor Research Peptides",
    intro:
      "Melanocortin analogues are studied for their interaction with the MC1R–MC5R receptor family in pigmentation and central nervous system research models. This hub groups the melanocortin-family compounds in the catalog with their lot documentation and technical data.",
    references: [
      { label: "Research Library", href: "/learn" },
      { label: "Peptide information", href: "/peptide-info" },
      { label: "Lab reports", href: "/lab-reports" },
    ],
    faqs: [
      {
        q: "What distinguishes the melanocortin analogues listed here?",
        a: "They differ in receptor selectivity and sequence. Each product page lists the molecular formula, weight and sequence recorded for that compound.",
      },
      {
        q: "Is identity confirmed by mass spectrometry?",
        a: "Yes, where the lot Certificate of Analysis reports it — the linked COA shows the method used for that lot.",
      },
      {
        q: "Are these approved for human use?",
        a: "No. They are supplied strictly for laboratory research.",
      },
    ],
  },
  {
    slug: "bioregulators",
    productIds: [22, 45, 41],
    title: "Peptide Bioregulators for Research | Amino Fuel Labs",
    description:
      "Short-chain peptide bioregulators with lot-matched third-party COAs, documented HPLC purity and listed vial strengths. For laboratory research use only.",
    h1: "Short-Chain Peptide Bioregulators",
    intro:
      "Peptide bioregulators are short synthetic peptides studied in gene-expression and tissue-specific research models, much of it published in Eastern European gerontology literature. This hub lists the bioregulators carried in the catalog with their documented specifications.",
    references: [
      { label: "Research Library", href: "/learn" },
      { label: "Blog: peptide research education", href: "/blog" },
      { label: "Certificate of Analysis library", href: "/coa" },
    ],
    faqs: [
      {
        q: "What is a peptide bioregulator?",
        a: "A short synthetic peptide, typically two to four amino acids, studied for tissue-specific regulatory activity in laboratory models.",
      },
      {
        q: "How is purity documented?",
        a: "Per lot, by reversed-phase HPLC, with the result shown on the Certificate of Analysis linked from each product page.",
      },
      {
        q: "Are human outcomes claimed?",
        a: "No. The published literature is preclinical, and these materials are for laboratory research use only.",
      },
    ],
  },
];

export interface CategoryHub extends CategoryHubDefinition {
  products: ProductLandingEntry[];
  priceFrom: number;
  priceTo: number;
}

const activeEntry = (entry: ProductLandingEntry) =>
  entry.isIndexable && entry.landingPageEnabled;

/** Published hubs — a definition with zero active products is dropped. */
export const CATEGORY_HUBS: CategoryHub[] = DEFINITIONS.map((def) => {
  const products = def.productIds
    .map((id) => PRODUCT_LANDING_PAGES.find((e) => e.id === id))
    .filter((e): e is ProductLandingEntry => Boolean(e) && activeEntry(e!));
  const prices = products.flatMap((p) => p.variants.map((v) => v.price));
  return {
    ...def,
    products,
    priceFrom: prices.length ? Math.min(...prices) : 0,
    priceTo: prices.length ? Math.max(...prices) : 0,
  };
}).filter((hub) => hub.products.length > 0);

export const categoryHubMap = new Map(CATEGORY_HUBS.map((h) => [h.slug, h]));

export const getCategoryHub = (slug?: string | null) =>
  slug ? categoryHubMap.get(slug.toLowerCase()) : undefined;

/** Hub a product belongs to, used for product-page breadcrumbs and links. */
export const getHubForProduct = (productId: number) =>
  CATEGORY_HUBS.find((hub) => hub.products.some((p) => p.id === productId));

export const CATEGORY_HUB_PATHS = CATEGORY_HUBS.map(
  (h) => `/research-peptides/${h.slug}`
);
