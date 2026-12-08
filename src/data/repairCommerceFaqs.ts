/** Keep only the confirmed stale commercial FAQs aligned with catalog variants. */
interface CommerceVariant {
  label: string;
  price: number;
}

interface CommerceFaq {
  q: string;
  a: string;
}

const COST_QUESTIONS: Record<string, string> = {
  retatrutide: "How much does Retatrutide cost?",
  tirzepatide: "How much does Tirzepatide cost?",
  "mots-c": "How much does MOTS-c cost?",
};

const money = (amount: number) => `$${amount.toFixed(2)}`;

function milligrams(label: string): number | undefined {
  // Whole-label match avoids calculating a misleading total for peptide blends.
  const match = /^\s*(\d+(?:\.\d+)?)\s*mg\s*$/i.exec(label);
  const amount = match ? Number(match[1]) : Number.NaN;
  return Number.isFinite(amount) && amount > 0 ? amount : undefined;
}

export function repairCommerceFaqs<T extends CommerceFaq>(
  slug: string,
  productName: string,
  variants: readonly CommerceVariant[],
  faqs: T[],
): T[] {
  const costQuestion = COST_QUESTIONS[slug];
  if (!costQuestion || !variants.length) return faqs;
  // Unexpected catalog data must not replace an existing answer.
  if (variants.some((variant) => !variant.label.trim() || !Number.isFinite(variant.price) || variant.price <= 0)) {
    return faqs;
  }

  const options = variants
    .map((variant) => {
      const mg = milligrams(variant.label);
      return `${variant.label} at ${money(variant.price)} per vial` +
        (mg ? ` (${money(variant.price / mg)} per mg)` : "");
    })
    .join("; ");

  return faqs.map((faq) => {
    if (faq.q === costQuestion) {
      return {
        ...faq,
        a: `${productName} is listed in these sizes: ${options}. ` +
          "Check the strength selector for availability and the linked Certificate of Analysis for the selected material. Shipping is shown at checkout.",
      };
    }
    if (slug === "retatrutide" && faq.q === "Is Retatrutide 10mg or 30mg the better value?") {
      const small = variants.find((variant) => milligrams(variant.label) === 10);
      const large = variants.find((variant) => milligrams(variant.label) === 30);
      if (!small || !large) return faq;
      return {
        ...faq,
        a: `Retatrutide 10mg is ${money(small.price)} per vial (${money(small.price / 10)} per mg), ` +
          `and 30mg is ${money(large.price)} per vial (${money(large.price / 30)} per mg). ` +
          "Compare all listed strengths in the pricing table above; availability and shipping are shown before checkout.",
      };
    }
    return faq;
  });
}

/**
 * Products whose Search Console queries are mostly "where to buy" / price but
 * whose pages lacked a direct answer. Answers are built only from catalog
 * values (sizes, prices, purity) plus sitewide shipping facts.
 */
const PURCHASE_FAQ_SLUGS = new Set([
  "ara-290",
  "kpv",
  "aicar",
  "thymosin-alpha-1",
  "ll-37",
  "epithalon",
]);

export function addPurchaseFaqs<T extends CommerceFaq>(
  slug: string,
  productName: string,
  purity: string,
  variants: readonly CommerceVariant[],
  faqs: T[],
): T[] {
  if (!PURCHASE_FAQ_SLUGS.has(slug) || !variants.length) return faqs;
  if (variants.some((v) => !v.label.trim() || !Number.isFinite(v.price) || v.price <= 0)) return faqs;
  const has = (q: string) => faqs.some((f) => f.q.trim().toLowerCase() === q.toLowerCase());
  const options = variants.map((v) => `${v.label} at ${money(v.price)}`).join("; ");
  const extra: CommerceFaq[] = [];
  const whereQ = `Where can I buy ${productName} in the USA?`;
  if (!has(whereQ)) {
    extra.push({
      q: whereQ,
      a: `You can order ${productName} directly on this page from Amino Fuel Labs. It ships from the USA with same-day dispatch on orders placed before 2:00 PM Eastern, includes a lot-matched third-party COA (${purity} HPLC purity), and ships free on orders over $300.`,
    });
  }
  const costQ = `How much does ${productName} cost?`;
  if (!has(costQ)) {
    extra.push({
      q: costQ,
      a: `${productName} is listed at ${options} per vial. The price includes the lot-matched Certificate of Analysis; shipping is shown at checkout.`,
    });
  }
  return [...faqs.slice(0, 1), ...(extra as T[]), ...faqs.slice(1)];
}
