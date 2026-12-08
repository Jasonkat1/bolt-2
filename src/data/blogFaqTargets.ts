/**
 * FAQ + long-tail link targets for priority peptides, shared by the blog
 * article component (visible Q&A) and the blog route head() (FAQPage schema),
 * so the on-page answers and the structured data stay 1:1 and both are
 * server-rendered.
 */
export type FaqItem = { q: string; a: string };

export type BoostTarget = {
  key: "retatrutide" | "bpc-157" | "tb-500" | "tirzepatide";
  display: string;
  buyHref: string;
  productHref: string;
  match: string[];
  faqs: FaqItem[];
  longTail: { label: string; href: string }[];
};

const BASE_URL = "https://www.aminofuellabs.com";
import { availableEditorial } from "./contentAvailability";

export const TARGETS: BoostTarget[] = [
  {
    key: "retatrutide",
    display: "Retatrutide",
    buyHref: "/buy/retatrutide",
    productHref: "/buy/retatrutide",
    match: ["retatrutide", "ly3437943", "triple agonist", "ggg", "triple-g"],
    faqs: [
      {
        q: "What is Retatrutide and how does it work?",
        a: "Retatrutide (LY3437943) is a first-in-class triple agonist that activates GLP-1, GIP, and glucagon receptors simultaneously. In Phase 2 and Phase 3 (TRIUMPH and TRANSCEND-T2D-1) trials, this triple-receptor mechanism produced up to 24.2% body-weight reduction at 48 weeks — the largest ever reported for a GLP-1 class compound — by combining appetite suppression, improved insulin sensitivity, and increased energy expenditure.",
      },
      {
        q: "Is Retatrutide stronger than Tirzepatide or Semaglutide?",
        a: "Head-to-head data favors Retatrutide. In comparable 48-week studies, Semaglutide produced ~15% weight loss, Tirzepatide ~22.5%, and Retatrutide ~24.2%. The added glucagon-receptor activation drives more fat oxidation than dual GIP/GLP-1 agonists like Tirzepatide, which is why researchers often call it the most potent metabolic peptide currently in clinical development.",
      },
      {
        q: "Where can I buy Retatrutide for research use in the USA?",
        a: "Amino Fuel Labs supplies research-grade Retatrutide (LY3437943) 10mg vials at ≥99% HPLC purity with a third-party Certificate of Analysis included with every order. Same-day USA dispatch is available, and free shipping is included on orders over $300.",
      },
      {
        q: "What is the typical research dose for Retatrutide?",
        a: "Published Phase 2 protocols escalated from 0.5 mg weekly up to 12 mg weekly subcutaneously. Most laboratory reconstitution references use 2 mL bacteriostatic water per 10 mg vial, giving 5 mg/mL for fine-tuned aliquoting. All dosing references are for in-vitro and animal-model research only.",
      },
      {
        q: "Does Retatrutide require refrigeration?",
        a: "Lyophilized Retatrutide is stable at room temperature in transit but should be refrigerated at 2–8°C upon arrival. Once reconstituted, store at 2–8°C and use within 28 days for optimal potency. Avoid freeze-thaw cycles.",
      },
    ],
    longTail: [
      { label: "Buy Retatrutide 10mg", href: "/buy/retatrutide" },
      { label: "Retatrutide research guide", href: "/blog/retatrutide-benefits-triple-agonist-weight-loss-research" },
      { label: "Retatrutide vs Tirzepatide", href: "/buy/retatrutide" },
      { label: "Triple agonist peptide for sale", href: "/buy/retatrutide" },
    ],
  },
  {
    key: "bpc-157",
    display: "BPC-157",
    buyHref: "/buy/bpc-157",
    productHref: "/buy/bpc-157",
    match: ["bpc-157", "bpc 157", "bpc157", "body protection compound", "pentadecapeptide"],
    faqs: [
      {
        q: "What is BPC-157 and what does it do?",
        a: "BPC-157 (Body Protection Compound-157) is a synthetic 15-amino-acid pentadecapeptide derived from a sequence found in human gastric juice. Preclinical research consistently shows accelerated tendon, ligament, muscle, and gastrointestinal mucosal repair, attributed to upregulation of VEGFR2 expression, nitric-oxide signaling, and growth-hormone receptor sensitivity in injured tissue.",
      },
      {
        q: "Where can I buy real BPC-157 with a Certificate of Analysis?",
        a: "Amino Fuel Labs sells BPC-157 5mg vials at ≥99% HPLC purity, lot-tested by an independent third-party lab. Every order includes a Certificate of Analysis (COA) showing HPLC purity, mass-spec identity, and endotoxin testing, plus same-day USA shipping.",
      },
      {
        q: "How is BPC-157 reconstituted for research?",
        a: "A common laboratory protocol reconstitutes a 5 mg vial with 2.5 mL bacteriostatic water, yielding 2 mg/mL. Researchers commonly cite subcutaneous dosing windows of 250–500 mcg/day in animal injury models. Store reconstituted solution at 2–8°C and use within 30 days.",
      },
      {
        q: "Is BPC-157 better than TB-500 for tissue repair?",
        a: "BPC-157 and TB-500 (Thymosin Beta-4) work through complementary but different mechanisms — BPC-157 drives angiogenesis and tendon-to-bone repair, while TB-500 drives actin sequestration and large-area soft-tissue regeneration. Many published wound-healing protocols stack them together; see our BPC-157 vs TB-500 comparison guide for the side-by-side mechanism table.",
      },
      {
        q: "Is BPC-157 stable at room temperature?",
        a: "Lyophilized BPC-157 is shelf-stable at room temperature for short transit periods but should be stored at 2–8°C long-term. After reconstitution, refrigerate immediately and protect from light. Discard if cloudiness or particulate forms.",
      },
    ],
    longTail: [
      { label: "Buy BPC-157 5mg", href: "/buy/bpc-157" },
      { label: "BPC-157 benefits research", href: "/blog/bpc-157-benefits-body-protection-compound-healing-recovery" },
      { label: "BPC-157 + TB-500 stack", href: "/buy/wolverine-stack" },
      { label: "Body protection compound for sale", href: "/buy/bpc-157" },
      { label: "BPC-157 research guide", href: "/blog/bpc-157-research-monograph" },
    ],
  },
  {
    key: "tb-500",
    display: "TB-500",
    buyHref: "/buy/tb-500",
    productHref: "/buy/tb-500",
    match: ["tb-500", "tb 500", "tb500", "thymosin beta", "thymosin-beta-4", "tβ4"],
    faqs: [
      {
        q: "What is TB-500 and how does Thymosin Beta-4 work?",
        a: "TB-500 is the synthetic, research-use fragment of Thymosin Beta-4 (Tβ4), a 43-amino-acid actin-binding peptide found naturally in nearly every human cell. It promotes cell migration, blood-vessel formation, and stem-cell recruitment to injury sites — the molecular foundation for the soft-tissue, ligament, and dermal-repair effects observed in published animal studies.",
      },
      {
        q: "Where can I buy TB-500 (Thymosin Beta-4) in the USA?",
        a: "Amino Fuel Labs offers TB-500 10mg vials at ≥99% HPLC purity, lot-verified by an independent third-party lab and shipped same-day from a U.S. facility. Every order ships with a Certificate of Analysis and free shipping on orders $300+.",
      },
      {
        q: "What is the standard reconstitution and dosing reference for TB-500?",
        a: "A typical laboratory protocol reconstitutes a 5 mg vial with 2.5 mL bacteriostatic water for a 2 mg/mL working concentration. Published rodent and equine injury models commonly use 2–2.5 mg twice weekly subcutaneously during a loading phase, then taper to weekly maintenance. All dosing references are for laboratory research only.",
      },
      {
        q: "Can TB-500 be stacked with BPC-157?",
        a: "Yes — the BPC-157 + TB-500 'Wolverine Stack' is one of the most-studied multi-peptide regenerative protocols. BPC-157 drives angiogenesis and tendon-bone repair; TB-500 drives cell migration and large-area soft-tissue regeneration. The mechanisms are complementary, not redundant.",
      },
      {
        q: "How long does reconstituted TB-500 stay potent?",
        a: "Refrigerated at 2–8°C and protected from light, reconstituted TB-500 typically retains research-grade potency for 30 days. Avoid freeze-thaw cycles and discard if discoloration or particulate appears.",
      },
    ],
    longTail: [
      { label: "Buy TB-500 10mg", href: "/buy/tb-500" },
      { label: "Thymosin Beta-4 for sale", href: "/buy/tb-500" },
      { label: "BPC-157 + TB-500 Wolverine Stack", href: "/buy/wolverine-stack" },
      { label: "TB-500 benefits research", href: "/blog/tb-500-benefits-thymosin-beta-4-recovery-repair" },
      { label: "TB-500 research overview", href: "/blog/tb-500-research-monograph" },
    ],
  },
  {
    key: "tirzepatide",
    display: "Tirzepatide",
    buyHref: "/buy/tirzepatide",
    productHref: "/buy/tirzepatide",
    match: ["tirzepatide", "ly3298176", "mounjaro", "zepbound", "dual agonist", "gip/glp-1", "gip glp-1"],
    faqs: [
      {
        q: "What is Tirzepatide and how does the dual GIP/GLP-1 mechanism work?",
        a: "Tirzepatide (LY3298176) is a once-weekly dual GIP and GLP-1 receptor agonist — the first compound in its class. By engaging both incretin receptors at once, it produces stronger glucose-dependent insulin secretion and appetite suppression than single-agonist GLP-1 peptides like Semaglutide, with up to 22.5% body-weight reduction in the SURMOUNT-1 Phase 3 trial.",
      },
      {
        q: "Where can I buy research-grade Tirzepatide in the USA?",
        a: "Amino Fuel Labs sells Tirzepatide 10mg vials at ≥99.5% HPLC purity, with a Certificate of Analysis included and same-day USA shipping. Every lot is third-party tested. Free shipping on orders over $300.",
      },
      {
        q: "Is Tirzepatide better than Semaglutide for metabolic research?",
        a: "Direct head-to-head trials (SURPASS-2) showed Tirzepatide produced superior HbA1c reduction and roughly 50% greater weight loss versus Semaglutide at matched doses. The added GIP-receptor activation appears to drive that delta, which is why Tirzepatide has become the new benchmark for GLP-1-class metabolic research.",
      },
      {
        q: "What is the typical research dose for Tirzepatide?",
        a: "Published trial protocols escalate from 2.5 mg weekly to 15 mg weekly subcutaneously over 20 weeks. A 10 mg lyophilized vial is commonly reconstituted with 2 mL bacteriostatic water (5 mg/mL) for laboratory aliquoting. All dose references are for in-vitro and animal-model research only.",
      },
      {
        q: "How should Tirzepatide be stored?",
        a: "Lyophilized Tirzepatide is stable at room temperature in transit but should be refrigerated at 2–8°C upon arrival. Reconstituted solution should be kept at 2–8°C, protected from light, and used within 28 days. Do not freeze.",
      },
    ],
    longTail: [
      { label: "Buy Tirzepatide 10mg", href: "/buy/tirzepatide" },
      { label: "Tirzepatide vs Semaglutide", href: "/buy/tirzepatide" },
      { label: "Tirzepatide vs Retatrutide", href: "/buy/retatrutide" },
      { label: "Dual GIP/GLP-1 agonist for sale", href: "/buy/tirzepatide" },
      { label: "Tirzepatide research guide", href: "/blog/tirzepatide-research-monograph" },
    ],
  },
];

export function pickTargets(slug: string, keywords: string[], title: string): BoostTarget[] {
  const haystack = `${slug} ${title} ${keywords.join(" ")}`.toLowerCase();
  const hits = TARGETS.filter(t => t.match.some(m => haystack.includes(m)));
  return availableEditorial(hits);
}
