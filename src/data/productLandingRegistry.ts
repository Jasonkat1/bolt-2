/**
 * Single source of truth for the /buy/:slug landing-page system.
 *
 * The registry is DERIVED from the existing catalog — it does not introduce a
 * second product database. Every entry is built from:
 *   - src/data/products.ts        (catalog: ids, prices, purity, stock, specs)
 *   - src/utils/productPageSlug   (existing canonical product slugs)
 *   - src/components/VariantChips (existing variant ids + prices)
 *   - src/data/peptideLandingPages / buyLandingPages (approved long-form copy)
 *
 * Variant child products (e.g. Retatrutide 30mg) intentionally do NOT get their
 * own landing page — they appear as variants of their parent product so every
 * product maps to exactly one canonical URL.
 */
import { products, type ProductData } from "@/data/products";
import { PRODUCT_PAGE_SLUGS } from "@/utils/productPageSlug";
import { PRODUCT_VARIANTS, VARIANT_CHILD_IDS } from "@/components/VariantChips";
import { peptideLandingMap } from "@/data/peptideLandingPages";
import { buyLandingPages } from "@/data/buyLandingPages";
import { normalizeSlug, auditLandingPageContent } from "@/utils/productSlug";
import {
  safeCopy,
  safeList,
  safeFaqs,
  rewriteResearchTerms,
} from "@/data/productCopySafety";
import { buildExpandedKeywords, dedupeKeywords } from "@/data/keywordExpansion";
import { repairCommerceFaqs, addPurchaseFaqs } from "@/data/repairCommerceFaqs";
import { buildProductMetaDescription } from "@/lib/productMetaDescription";
import { getProductDescription } from "@/lib/productDescriptionUpdate";
import {
  resolveProductVariantDocumentation,
  type ProductVariantDocumentation,
} from "@/data/productVariantDocumentation";



export const SITE_URL = "https://www.aminofuellabs.com";

/**
 * Pre-migration addressing restored: EVERY product landing page is canonical
 * at its original /peptides/:slug URL — the addresses Google ranked before the
 * /buy/ migration. /buy/:slug stays live (links, cart, ads) and points its
 * canonical at the /peptides/ address, so credit consolidates on one URL.
 */
export const LEGACY_CANONICAL_SLUGS = new Set<string>();

/** Canonical path for a product landing page — always the original URL. */
export const productCanonicalPath = (slug: string): string =>
  `/peptides/${slug}`;

export interface LandingVariant {
  id: number;
  name: string;
  label: string;
  price: number;
  priceLabel: string;
  sku: string;
  inStock: boolean;
  coaUrl: string;
  packageContents: string;
  documentation?: ProductVariantDocumentation;
}

export interface FaqItem {
  q: string;
  a: string;
  href?: string;
  linkLabel?: string;
}

export interface ProductLandingEntry {
  id: number;
  slug: string;
  name: string;
  displayName: string;
  /** Brand-free short product name without strength, e.g. "BPC-157" */
  shortName: string;
  /** Keyword-first page heading, identical pattern across all landing pages */
  h1: string;
  category: string;
  researchArea: string;
  classification: string;
  price: number;
  priceLabel: string;
  compareAtPrice?: number;
  purity: string;
  hplcPurity?: string;
  form: string;
  storage: string;
  batchNumber?: string;
  testDate?: string;
  molecularFormula?: string;
  molecularWeight?: string;
  sequence?: string;
  size?: string;
  sku: string;
  inStock: boolean;
  coaUrl: string;
  canonicalUrl: string;
  isIndexable: boolean;
  landingPageEnabled: boolean;
  seoTitle: string;
  seoDescription: string;
  /** 45–75 word product-specific summary rendered directly beneath the H1. */
  heroSummary: string;
  shortDescription: string;
  researchOverview: string;

  mechanism?: string;
  applications: string[];
  packageContents: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  faqs: FaqItem[];
  variants: LandingVariant[];
  /**
   * Long-form editorial copy (from buyLandingPages) rendered on the landing
   * page. Dosing/administration, stacking and competitor-comparison blocks are
   * intentionally excluded from product sales pages.
   */
  longForm?: {
    intro?: string;
    whyBuyHere?: string[];
    mechanism?: string;
    researchSummary?: string;
    qualityGuarantee?: string;
    shippingPolicy?: string;
    relatedPeptides?: { label: string; href: string }[];
  };
  /** Primary literature about the studied compound (not supplier testing). */
  primaryReferences?: PrimaryReference[];
}

export interface PrimaryReference {
  citation: string;
  title: string;
  href: string;
}

const PRIMARY_REFERENCES: Record<string, PrimaryReference[]> = {
  retatrutide: [
    {
      citation: "Coskun et al., Cell Metabolism (2022)",
      title:
        "LY3437943, a novel triple glucagon, GIP, and GLP-1 receptor agonist for glycemic control and weight loss: From discovery to clinical proof of concept",
      href: "https://pubmed.ncbi.nlm.nih.gov/35985340/",
    },
    {
      citation: "Jastreboff et al., New England Journal of Medicine (2023)",
      title: "Triple-Hormone-Receptor Agonist Retatrutide for Obesity — A Phase 2 Trial",
      href: "https://pubmed.ncbi.nlm.nih.gov/37366315/",
    },
  ],
};


const buyPageMap = new Map(buyLandingPages.map((p) => [p.slug, p]));
const productById = new Map<number, ProductData>(products.map((p) => [p.id, p]));

const toNumber = (price: string | number | undefined): number => {
  if (typeof price === "number") return price;
  return Number(String(price ?? "").replace(/[^0-9.]/g, "")) || 0;
};

/** Lowercase prose casing that preserves acronyms (NNMT, GLP-1, EPO). */
const proseCase = (text: string) =>
  text
    .split(" ")
    .map((w) => (/[A-Z]{2,}|\d/.test(w) ? w : w.toLowerCase()))
    .join(" ");

const VOWEL_SOUND_LETTERS = /^[AEFHILMNORSX]$/;
const article = (text: string) => {
  const first = text.trim().split(/[\s-]/)[0] ?? "";
  if (/^[A-Z0-9-]{2,}$/.test(first)) return VOWEL_SOUND_LETTERS.test(first[0]) ? "an" : "a";
  return /^[aeiou]/i.test(first) ? "an" : "a";
};

/** Topic labels keep acronym casing but read as prose. */
const topicList = (items: readonly string[], count = 3) =>
  items.slice(0, count).map(proseCase).join(", ");

const money = (value: number) => `$${value.toFixed(2)}`;

function buildVariants(product: ProductData): LandingVariant[] {
  const config = PRODUCT_VARIANTS[product.id];
  if (!config) {
    const documentation = resolveProductVariantDocumentation(
      product.id,
      product.id,
      product.batchNumber,
    );
    return [
      {
        id: product.id,
        name: product.name,
        label:
          product.sizeLabel ??
          product.form?.match(/[\d,]+\s?(mg|mcg|iu|ml)/i)?.[0] ??
          "Single vial",
        price: toNumber(product.price),
        priceLabel: money(toNumber(product.price)),
        sku: `AFL-${product.id}`,
        inStock: product.inStock !== false,
        coaUrl: `/coa/${product.id}`,
        packageContents: documentation?.packageContents ?? `1 × ${product.form} vial of ${product.name}, batch-matched Certificate of Analysis, and handling documentation.`,
        documentation,
      },
    ];
  }

  return config.options.map((opt) => {
    const resolved = config.resolve(opt.value);
    const target = productById.get(resolved.id);
    const documentation = resolveProductVariantDocumentation(
      product.id,
      resolved.id,
      target?.batchNumber,
    );
    return {
      id: resolved.id,
      name: resolved.name,
      label: opt.label,
      price: toNumber(resolved.price),
      priceLabel: money(toNumber(resolved.price)),
      sku: `AFL-${resolved.id}`,
      inStock: (target?.inStock ?? true) !== false,
      coaUrl: documentation?.coaUrl ?? `/coa/${resolved.id}`,
      packageContents: documentation?.packageContents ?? `1 × ${target?.form ?? `${opt.label} vial`} of ${resolved.name}, batch-matched Certificate of Analysis, and handling documentation.`,
      documentation,
    };
  });
}

/**
 * Exactly four visible, product-specific FAQs per page, covering identity /
 * research context, testing + COA, physical form + storage, and the
 * research-use limitation. Editorial FAQs from the buy-page copy are only
 * used when they pass the compliance filter.
 */
// Verified long-tail research questions are published on every product page in
// addition to the four canonical topics. Entries are per-product editorial copy
// (deduplicated against the core set), so no two pages repeat the same block.

const normaliseAnswer = (text: string) => text.replace(/\s+/g, " ").trim().toLowerCase();

// Sitewide shipping/payment/policy answers: excluded from product FAQ blocks.
const SHARED_ANSWER_KEYS = new Set(
  [
    "Orders placed before 2:00 PM Eastern Time ship the same business day from our USA fulfillment center. Standard delivery typically arrives in 2–4 business days. Express options are available at checkout, and shipping is free on every order over $300.",
    "Yes — every vial is paired with a third-party HPLC and mass-spectrometry COA. You can view the COA for every peptide we sell at /lab-reports before you purchase, and a fresh batch-specific COA is delivered with the order.",
    "We accept all major credit and debit cards, Zelle, and secure ACH transfers via our manual checkout flow. Orders are confirmed by email within minutes and processed for same-day dispatch.",
    "No. All peptides sold by Amino Fuel Labs are strictly for in-vitro research and laboratory use only. They are not approved for human consumption, diagnostic, or therapeutic application.",
  ].map(normaliseAnswer)
);

// Answers already published on an earlier product page; keeps every /buy page unique.
const usedAnswerKeys = new Set<string>();

// Product-specific long-tail questions for pages whose editorial set is thin.
// Each answer is written once and used on a single page only.
const LONGTAIL_FAQS: Record<string, FaqItem[]> = {
  "fox04-dri": [
    {
      q: "Is FOXO4-DRI the same compound as FOX04-DRI?",
      a: "They refer to the same research peptide. Amino Fuel Labs lists the catalogue name FOXO4-DRI, matching the spelling used in published senescence literature; older references and labels sometimes write FOX04-DRI with a zero. Match the lot number on the vial to the Certificate of Analysis rather than the spelling used in a citation.",
    },
    {
      q: "What vial size of FOXO4-DRI is supplied?",
      a: "This listing supplies a single 10mg lyophilised vial with its batch-matched Certificate of Analysis and handling documentation. No reconstitution solvent is included.",
    },
    {
      q: "How is FOXO4-DRI purity verified before release?",
      a: "Each batch is assayed by an independent laboratory using reversed-phase HPLC for area-percent purity and mass spectrometry for identity confirmation, and the report is released against the lot number printed on the vial.",
    },
  ],
  "aod-9604": [
    {
      q: "What is AOD-9604 in research terms?",
      a: "AOD-9604 is a synthetic fragment analogue derived from the C-terminal region of human growth hormone. It is catalogued here as a laboratory reference material and is described in the literature only through in-vitro and preclinical models.",
    },
    {
      q: "How should an AOD-9604 vial be handled once received?",
      a: "Keep the sealed lyophilised vial cold and shielded from light until it is used in the laboratory. Record the lot number against the Certificate of Analysis so any measurement can be traced back to the batch tested.",
    },
  ],
  "5-amino-1mq": [
    {
      q: "Is 5-Amino-1MQ a peptide or a small molecule?",
      a: "5-Amino-1MQ is a small-molecule research compound rather than a peptide, which is why its identity data are reported as a molecular formula and weight instead of an amino-acid sequence. It is still released with third-party HPLC and mass-spectrometry documentation.",
    },
    {
      q: "What documentation ships with 5-Amino-1MQ?",
      a: "Every order includes the batch-specific Certificate of Analysis matched to the vial's lot number, together with the handling and storage sheet for the material.",
    },
  ],
  "melanotan-2": [
    {
      q: "What is the difference between Melanotan 1 and Melanotan 2 in the catalogue?",
      a: "They are two distinct research peptides with different sequences and separate lot documentation, listed on separate pages. Compare each Certificate of Analysis directly; results reported for one are not transferable to the other.",
    },
  ],
  "melanotan-1": [
    {
      q: "Which analytical data are reported for Melanotan 1 lots?",
      a: "Each Melanotan 1 batch is released with reversed-phase HPLC area-percent purity and mass-spectrometry identity confirmation from an independent laboratory, tied to the lot number on the vial.",
    },
  ],
  vilon: [
    {
      q: "What class of research material is Vilon?",
      a: "Vilon is a short synthetic peptide catalogued among the bioregulator research materials. Published interest is confined to in-vitro and preclinical study models.",
    },
  ],
  testagen: [
    {
      q: "How does Testagen differ from the other bioregulator peptides listed?",
      a: "Testagen is a separate short peptide with its own sequence, vial size and lot documentation. Each bioregulator listing is tested and released independently, so review the Certificate of Analysis for the specific material you intend to study.",
    },
  ],
  epithalon: [
    {
      q: "Is Epithalon the same as Epitalon in published research?",
      a: "Yes — Epithalon and Epitalon are alternative transliterations of the same tetrapeptide. Confirm identity through the mass-spectrometry data on the lot report rather than the spelling used in a paper.",
    },
  ],
  dsip: [
    {
      q: "What does DSIP stand for?",
      a: "DSIP is the abbreviation for Delta Sleep-Inducing Peptide, a nonapeptide first characterised in laboratory studies. It is supplied strictly as a research material with batch-level analytical documentation.",
    },
  ],
  tirzepatide: [
    {
      q: "What is GIP in Tirzepatide research?",
      a: "GIP stands for glucose-dependent insulinotropic polypeptide, an incretin hormone receptor studied alongside GLP-1. Tirzepatide is described in the published literature as a dual GIP/GLP-1 receptor agonist, which is why GIP appears throughout its preclinical and clinical research record.",
    },
  ],
  retatrutide: [],
};




function buildFaqs(
  _slug: string,

  product: ProductData,
  name: string,
  purity: string,
  form: string,
  storage: string,
  configFaqs: FaqItem[]
): FaqItem[] {
  const focus = rewriteResearchTerms(
    topicList(product.applications?.length ? product.applications : product.researchFocus)
  );

  const core: FaqItem[] = [
    {
      q: `What is ${name} studied for?`,
      a: _slug === "retatrutide"
        ? "Retatrutide is studied for activity at GLP-1, GIP and glucagon receptors. Published research includes preclinical studies and clinical trials. The material listed here is supplied for laboratory research only; published clinical findings do not establish the safety or efficacy of this supplier's material."
        : `${name} appears in laboratory research covering ${focus}. Every reference describes in-vitro or preclinical study models, not outcomes in people.`,
    },
    {
      q: `Does ${name} include a Certificate of Analysis?`,
      a: `Yes. Each ${name} lot ships with a batch-specific third-party Certificate of Analysis reporting ${purity} purity by reversed-phase HPLC with mass-spectrometry identity confirmation. The COA linked on this page matches the lot number printed on the vial.`,
    },
    {
      q: `What form does ${name} arrive in and how is it stored?`,
      a: `${name} is supplied as ${form.toLowerCase()} in a sealed vial with its lot documentation. Store at ${storage}, protect the vial from light and avoid repeated freeze–thaw cycles.`,
    },
    {
      q: "Does HPLC purity tell me the net peptide content?",
      a: "No. HPLC area-percent purity and net peptide content are different measurements. Review the report for each value rather than treating them as interchangeable.",
      href: "/blog/peptide-purity-vs-net-content",
      linkLabel: "Read about peptide purity versus net content",
    },
  ];

  const extras = safeFaqs(configFaqs).filter(
    (f) => !core.some((c) => c.q.trim().toLowerCase() === f.q.trim().toLowerCase())
  );

  // The four canonical topics always lead. Editorial entries that clear the
  // compliance filter follow, so product-specific long-tail questions are
  // answered on the page and in its FAQ structured data.
  const seen = new Set(core.map((c) => c.q.trim().toLowerCase()));

  const appended = extras.filter((f) => {
    const key = f.q.trim().toLowerCase();
    if (seen.has(key)) return false;
    const answerKey = normaliseAnswer(f.a);
    // Boilerplate shipping/payment/policy answers repeat sitewide and add no
    // long-tail value; they already live on the shipping and policy pages.
    if (SHARED_ANSWER_KEYS.has(answerKey)) return false;
    // Any remaining answer text is published on one product page only, so no
    // two /buy pages carry identical FAQ copy.
    if (usedAnswerKeys.has(answerKey)) return false;
    usedAnswerKeys.add(answerKey);
    seen.add(key);
    return true;
  });
  const faqs = [...core, ...appended];

  // Apply corrections only to FOXO4-DRI.
  if (_slug !== "fox04-dri") return faqs;

  return faqs.map((faq) => {
    if (faq.q === "Is FOXO4-DRI the same compound as FOX04-DRI?") {
      return {
        ...faq,
        a:
          "Amino Fuel Labs uses FOXO4-DRI as its catalog name, matching " +
          "the spelling in published senescence literature; some older " +
          "references write FOX04-DRI with a zero. " +
          "Review the lot-specific analytical documentation and confirm " +
          "the supplied material's identity before comparing it with " +
          "research published under either spelling.",
        href: "/coa/47",
        linkLabel: "Review FOXO4-DRI documentation",
      };
    }

    if (faq.q === `What form does ${name} arrive in and how is it stored?`) {
      return {
        ...faq,
        a:
          `${name} is supplied as ${form.toLowerCase()} ` +
          "in a sealed vial with its lot documentation. " +
          `Storage: ${storage.replace(/[.\s]+$/, "")}. ` +
          "Avoid repeated freeze–thaw cycles.",
      };
    }

    return faq;
  });
}



function buildEntry(product: ProductData, slug: string): ProductLandingEntry {
  const cfg = peptideLandingMap.get(slug);
  const buyPage = buyPageMap.get(slug);
  const name = product.displayName ?? product.name;
  const shortName = cfg?.name ?? (name.replace(/\s+\d+\s?(mg|mcg|iu).*/i, "").trim() || name);
  // Strength families carry one lot per vial size; never present one lot's
  // measured purity as the result for every strength.
  const strengthPurities = (PRODUCT_VARIANTS[product.id]?.options ?? [])
    .map((option) => ({
      label: option.label,
      lot: productById.get(PRODUCT_VARIANTS[product.id].resolve(option.value).id),
    }))
    .filter((entry) => Boolean(entry.lot?.hplcPurity))
    .map((entry) => `${entry.label} lot ${entry.lot!.hplcPurity}`);
  const purity = slug === "retatrutide" && strengthPurities.length > 1
    ? `lot-specific (${strengthPurities.join(", ")}; other strengths per their own certificate)`
    : cfg?.purity ?? product.hplcPurity ?? product.purity;
  const form = cfg?.form ?? product.form;
  const storage = cfg?.storage ?? product.storage;
  const price = toNumber(product.price);
  const canonicalUrl = `${SITE_URL}${productCanonicalPath(slug)}`;
  const variants = buildVariants(product);
  const inStock = product.inStock !== false;

  const strengthLabels = variants.map((v) => v.label).filter((l) => /\d/.test(l));
  const strengthDisplay = strengthLabels.length
    ? strengthLabels.join(", ")
    : (form.match(/[\d,]+\s?(mg|mcg|iu|ml)/i)?.[0] ?? "");
  const primaryStrength = strengthLabels[0] ?? strengthDisplay;
  const purityLabel = purity ? `${purity} Purity` : "Third-Party Tested";

  // Pre-migration title/description pattern restored (2026-09-21): approved
  // editorial copy wins, otherwise the original generic fallback.
  void purityLabel;
  void primaryStrength;
  const seoTitle =
    cfg?.seoTitle ?? safeCopy(buyPage?.title) ?? `Buy ${shortName} | Lab-Tested Research Product`;

  const seoDescription = getProductDescription(slug, buildProductMetaDescription(shortName)) as string;

  const classificationProse = proseCase(product.peptideCategory ?? product.category);

  // 45–75 word hero summary assembled from verified catalog fields only.
  const focusTopics = rewriteResearchTerms(
    topicList(cfg?.applications ?? product.applications ?? product.researchFocus)
  );

  // "What is …" overview: approved editorial copy when it passes the
  // compliance filter, otherwise an original overview built from verified
  // specification fields.
  const specLine = [
    product.molecularFormula ? `molecular formula ${product.molecularFormula}` : null,
    product.molecularWeight ? `molecular weight ${product.molecularWeight}` : null,
    product.sequence ? `sequence ${product.sequence}` : null,
  ]
    .filter(Boolean)
    .join(", ");
  const generatedOverview = [
    `${shortName} is catalogued by Amino Fuel Labs as ${article(classificationProse)} ${classificationProse} and is supplied as ${form.toLowerCase()} for controlled laboratory work.`,
    specLine ? `Reported identity data for this compound include ${specLine}.` : "",
    slug === "retatrutide"
      ? "It is studied for activity at GLP-1, GIP and glucagon receptors in preclinical studies and clinical trials; published findings describe the studied compound and do not establish the safety or efficacy of this supplier's material."
      : `Published laboratory interest centres on ${focusTopics}, studied in in-vitro systems and preclinical models rather than in people.`,
    `Material is released lot by lot: each batch is assayed by an independent laboratory using reversed-phase HPLC for purity and mass spectrometry for identity, and the resulting Certificate of Analysis is matched to the lot number printed on the vial you receive.`,
    `Vials are stored at ${storage.toLowerCase()} and are shipped from our United States facility with the accompanying lot documentation.`,
    `Amino Fuel Labs publishes no administration protocol for ${shortName}; it is distributed strictly for laboratory research.`,
  ]
    .filter(Boolean)
    .join(" ");
  const editorialOverview = cfg?.whatIs ? rewriteResearchTerms(cfg.whatIs) : undefined;
  const researchOverview = safeCopy(editorialOverview) ?? generatedOverview;

  const heroSummary = safeCopy(product.heroSummary) ?? [
    `${shortName} is ${article(classificationProse)} ${classificationProse} supplied by Amino Fuel Labs for controlled laboratory research involving ${focusTopics}.`,
    strengthDisplay
      ? `It is available as ${strengthDisplay} in ${form.replace(/\s*\(.*\)\s*/, "").toLowerCase()}.`
      : `It is supplied as ${form.toLowerCase()}.`,
    purity
      ? `Each lot is released against third-party reversed-phase HPLC testing reporting ${purity} purity, with the batch-specific Certificate of Analysis linked on this page.`
      : `Each lot is released against third-party testing, with the batch-specific Certificate of Analysis linked on this page.`,
    "For laboratory research only.",
  ].join(" ");

  const suppliedIntro: Record<string, string> = {
    "retatrutide": "Retatrutide (LY3437943) is a research peptide studied at the GLP-1, GIP and glucagon receptors. Amino Fuel Labs lists 10mg, 30mg and 50mg lyophilized vials for laboratory research. Compare current prices in the table above, then select a vial size to review its availability, lot number and linked Certificate of Analysis. Read the HPLC purity result for that specific lot; a result for one strength does not establish purity for the others. Vial size is the quantity of material supplied in each vial.",
    "bpc-157": "Explore BPC-157 10mg for laboratory research, with product specifications and analytical documentation available for review. When evaluating a BPC-157 research peptide, check the vial quantity, material identity and lot information together. Use the linked BPC-157 certificate of analysis to review the measurements reported for the relevant batch. For laboratory research only.",
    "ghk-cu": "Review GHK-Cu 100mg for laboratory research, including its specifications and available analytical documentation. For copper peptide research, start by confirming the identity of the material and the lot associated with the report. The GHK-Cu COA provides batch-level information for evaluating the listed GHK-Cu research peptide against your study requirements. For laboratory research only.",
    "mots-c": "Explore MOTS-C research peptide options for laboratory work, including MOTS-C 10mg and other currently available vial sizes. Compare the selected variant's specifications and associated documentation before choosing material. For readers following mitochondrial peptide research, our linked research article provides context for evaluating published studies. For laboratory research only.",
  };


  return {
    id: product.id,
    slug,
    name: product.name,
    displayName: name,
    shortName,
    // Single, consistent commercial heading: "Buy {name} {strengths}".
    h1: `Buy ${shortName}${strengthDisplay ? ` ${strengthDisplay}` : ""}`,

    category: product.category,
    researchArea: product.peptideCategory ?? product.researchFocus[0] ?? product.category,
    classification: product.peptideCategory ?? product.category,
    price,
    priceLabel: money(price),
    compareAtPrice: product.originalPrice ? toNumber(product.originalPrice) : undefined,
    purity,
    hplcPurity: product.hplcPurity,
    form,
    storage,
    batchNumber: product.batchNumber,
    testDate: product.testDate,
    molecularFormula: product.molecularFormula,
    molecularWeight: product.molecularWeight,
    sequence: product.sequence,
    size: cfg?.size,
    sku: cfg?.sku ?? `AFL-${product.id}`,
    inStock,
    coaUrl: `/coa/${product.id}`,
    canonicalUrl,
    isIndexable: true,
    landingPageEnabled: true,
    seoTitle,
    seoDescription,
    heroSummary,
    shortDescription: product.description,
    researchOverview,
    mechanism: safeCopy(cfg?.mechanism),
    applications: (cfg?.applications ?? product.applications ?? product.researchFocus).map(
      rewriteResearchTerms
    ),
    packageContents: variants[0]?.packageContents ?? `1 × ${cfg?.size ?? form} vial of ${shortName}, batch-matched Certificate of Analysis, and handling documentation.`,
    primaryKeyword: `buy ${shortName.toLowerCase()}`,
    secondaryKeywords: dedupeKeywords([
      ...(cfg?.keywords ??
        buyPage?.keywords ?? [
          `${shortName.toLowerCase()} for sale`,
          `${shortName.toLowerCase()} research peptide`,
          `${shortName.toLowerCase()} COA`,
        ]),
      ...buildExpandedKeywords({
        shortName,
        strengthDisplay,
        category: product.category,
        researchArea: product.peptideCategory ?? product.researchFocus[0],
        classification: product.peptideCategory,
      }),
    ]),


    faqs: addPurchaseFaqs(slug, shortName, purity, variants, repairCommerceFaqs(slug, shortName, variants, buildFaqs(slug, product, shortName, purity, form, storage, [
      ...(buyPage?.faqs ?? []),
      ...(cfg?.faqs ?? []),
      ...(LONGTAIL_FAQS[slug] ?? []),
    ]))),
    variants,
    // Editorial copy passes through the compliance filter: dosing, stacking and
    // competitor-comparison blocks never reach a product sales page.
    // Products without an approved editorial entry still get a procurement
    // block, assembled only from verified catalog values (strengths, price,
    // purity, form, storage, lot documentation) so the page structure matches
    // the rest of the catalog without inventing claims.
    primaryReferences: PRIMARY_REFERENCES[slug],
    longForm: buyPage
      ? {
          intro: suppliedIntro[slug] ?? safeCopy(buyPage.intro),
          whyBuyHere: safeList(buyPage.whyBuyHere),
          mechanism: safeCopy(buyPage.mechanism),
          researchSummary: safeCopy(buyPage.researchSummary),
          qualityGuarantee: safeCopy(buyPage.qualityGuarantee),
          shippingPolicy: safeCopy(buyPage.shippingPolicy),
          relatedPeptides: buyPage.relatedPeptides,
        }
      : {
          whyBuyHere: safeList([
            strengthDisplay
              ? `${shortName} is catalogued in ${strengthDisplay}, listed from ${money(price)} per vial, so the exact strength and current price are visible before checkout.`
              : `${shortName} is listed at ${money(price)} per vial, so the current price is visible before checkout.`,
            `Review the linked ${shortName} certificate of analysis for the reported analytical results and lot identifier.`,
            `Specifications are published on the page rather than on request: ${shortName} is supplied as ${form.toLowerCase()} and stored at ${storage}.`,
          ]),
        },



  };
}

/** Products intentionally excluded from /buy/:slug landing pages. */
export const EXCLUDED_PRODUCTS = products
  .filter((p) => VARIANT_CHILD_IDS.has(p.id) || !PRODUCT_PAGE_SLUGS[p.id])
  .map((p) => ({
    id: p.id,
    name: p.name,
    reason: VARIANT_CHILD_IDS.has(p.id)
      ? "Variant of a parent product — sold as a strength option on the parent landing page"
      : "Research supply, not a peptide product — no landing page slug assigned",
  }));

export const PRODUCT_LANDING_PAGES: ProductLandingEntry[] = products
  .filter((p) => !VARIANT_CHILD_IDS.has(p.id) && Boolean(PRODUCT_PAGE_SLUGS[p.id]))
  .map((p) => buildEntry(p, normalizeSlug(PRODUCT_PAGE_SLUGS[p.id])));

export const productLandingMap = new Map(
  PRODUCT_LANDING_PAGES.map((entry) => [entry.slug, entry])
);

export const PRODUCT_LANDING_SLUGS = PRODUCT_LANDING_PAGES.map((e) => e.slug);

export function getProductLanding(slug?: string | null) {
  if (!slug) return undefined;
  return productLandingMap.get(normalizeSlug(slug));
}

/** Related products: same research area first, never the current product, deduped. */
export function getRelatedLandingPages(slug: string, limit = 4) {
  const current = productLandingMap.get(slug);
  if (!current) return [];
  const pool = PRODUCT_LANDING_PAGES.filter((p) => p.slug !== slug && p.inStock);
  const sameArea = pool.filter((p) => p.researchArea === current.researchArea);
  const rest = pool.filter((p) => p.researchArea !== current.researchArea);
  const seen = new Set<number>();
  return [...sameArea, ...rest]
    .filter((p) => (seen.has(p.id) ? false : (seen.add(p.id), true)))
    .slice(0, limit);
}

/** Dev-only content integrity audit (never rendered publicly). */
if (import.meta.env?.DEV) {
  const issues = auditLandingPageContent(
    PRODUCT_LANDING_PAGES.map((p) => ({
      id: String(p.id),
      name: p.name,
      landing_page_slug: p.slug,
      seo_title: p.seoTitle,
      seo_description: p.seoDescription,
      short_description: p.shortDescription,
      research_overview: p.researchOverview,
    }))
  );
  if (issues.length) {
    // eslint-disable-next-line no-console
    console.warn("[landing-page audit]", issues);
  }
}
