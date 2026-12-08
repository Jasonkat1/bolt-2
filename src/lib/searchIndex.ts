/**
 * Global site search index.
 * Built lazily (on first search open) from existing catalog + content data only.
 * It never invents pages: every entry points at a route that already exists.
 */

export interface SearchEntry {
  title: string;
  subtitle?: string;
  path: string;
  group: "Products" | "Research Library" | "Articles" | "Pages";
  keywords: string;
}

const STATIC_PAGES: Array<{ title: string; path: string; subtitle?: string; keywords?: string }> = [
  { title: "All Products", path: "/research-products", subtitle: "Full catalog", keywords: "shop catalog peptides buy" },
  { title: "Research Peptides", path: "/research-peptides-for-sale", subtitle: "Peptides for sale" },
  { title: "Research Library", path: "/learn", subtitle: "Guides, monographs, comparisons" },
  { title: "Blog", path: "/blog", subtitle: "Latest articles" },
  { title: "Lab Reports", path: "/lab-reports", keywords: "coa certificate of analysis testing purity hplc" },
  { title: "Certificates of Analysis", path: "/coa", keywords: "coa lot number purity lab report" },
  { title: "Quality & Testing", path: "/quality-testing", keywords: "purity hplc endotoxin" },
  { title: "Reconstitution Guide", path: "/reconstitution-guide", keywords: "mixing bacteriostatic water calculator dosage" },
  { title: "Peptide Information", path: "/peptide-information", keywords: "reference education" },
  { title: "FAQ", path: "/faq", keywords: "questions help support" },
  { title: "About Amino Fuel Labs", path: "/about", keywords: "company mission" },
  { title: "Contact", path: "/contact", keywords: "email support help" },
  { title: "Wholesale", path: "/wholesale", keywords: "bulk b2b partner pricing" },
  { title: "Press", path: "/press" },
  { title: "Partners", path: "/partners" },
  { title: "Shipping, Returns & Refunds", path: "/refund-policy", keywords: "return policy refund 15 day unopened shipping" },
  { title: "Terms of Service", path: "/terms" },
  { title: "Privacy Policy", path: "/privacy-policy" },
  { title: "Disclaimer", path: "/disclaimer" },
  { title: "Cart", path: "/cart", keywords: "basket order" },
  { title: "Checkout", path: "/checkout", keywords: "pay order" },
  { title: "My Account", path: "/profile", keywords: "orders account login sign in" },
];

/**
 * Extra search terms per product id: nicknames, alternate spellings and the
 * plain-language reason someone looks for it. Nothing here changes catalog
 * data, names, prices or page copy — it only widens what the search box matches.
 */
const PRODUCT_SYNONYMS: Record<number, string> = {
  998: "bacteriostatic water bac water sterile diluent mixing",
  999: "bacteriostatic water bac water syringes kit mixing supplies reconstitution",
  12: "reta triple agonist glp-1 gip glucagon weight fat loss",
  13: "reta triple agonist glp-1 gip glucagon weight fat loss large vial",
  15: "tirz dual agonist glp-1 gip weight fat loss",
  2: "tb500 thymosin beta 4 tb4 healing repair injury recovery",
  10: "ghkcu copper peptide skin hair collagen anti aging",
  1: "bpc157 body protection compound gut healing repair injury recovery",
  7: "aod9604 hgh fragment 176-191 fat loss body composition",
  9: "aicar ampk endurance performance energy",
  14: "5amino1mq nnmt fat loss metabolism",
  46: "5amino1mq nnmt fat loss metabolism large vial",
  34: "slupp332 slu pp 332 slupp322 slu pp 322 slu-pp-332 err agonist exercise mimetic metabolic",
  11: "motsc mots c mitochondrial metabolism energy",
  37: "motsc mots c mitochondrial metabolism energy large vial",
  17: "cjc1295 ipamorelin blend growth hormone gh ghrh ghrp natural hgh",
  18: "selank anxiety calm focus nootropic brain",
  19: "semax focus memory nootropic brain cognition",
  22: "epithalon epitalon telomere longevity anti aging sleep",
  44: "epithalon epitalon telomere longevity anti aging large vial",
  21: "kpv inflammation gut skin anti inflammatory",
  20: "nad nad+ nicotinamide adenine dinucleotide energy longevity anti aging",
  23: "vip vasoactive intestinal peptide immune lung neuro",
  24: "thymalin thymus immune support",
  25: "thymosin alpha 1 ta1 taq immune support",
  26: "ll37 cathelicidin antimicrobial immune",
  27: "ss31 elamipretide mitochondria energy",
  28: "melanotan 1 mt1 mt-1 tan tanning skin pigment",
  29: "melanotan 2 mt2 mt-2 tan tanning skin pigment libido",
  31: "ara290 cibinetide nerve neuropathy neuroprotection",
  32: "tesamorelin egrifta ghrh growth hormone visceral fat",
  36: "hmg menotropin fertility hormone lh fsh",
  35: "hcg chorionic gonadotropin fertility hormone testosterone",
  100: "dsip delta sleep inducing peptide sleep insomnia rest",
  4: "pt141 bremelanotide libido sexual desire",
  40: "kisspeptin kiss1 hormone fertility testosterone lh",
  41: "testagen bioregulator testosterone hormone khavinson",
  42: "dihexa cognition memory nootropic brain bdnf",
  43: "pnc27 p53 cancer oncology research",
  45: "vilon bioregulator khavinson immune longevity",
  47: "foxo4 fox04 foxo4dri dri senolytic longevity anti aging senescence",
  33: "hgh human growth hormone somatropin growth",
};

let cached: SearchEntry[] | null = null;

export async function buildSearchIndex(): Promise<SearchEntry[]> {
  if (cached) return cached;

  const [{ productsMinimal }, { getProductPagePath }, { RESEARCH_LIBRARY }, blogIndex] = await Promise.all([
    import("@/data/productsMinimal"),
    import("@/utils/productPageSlug"),
    import("@/data/researchLibrary"),
    import("@/data/generated/blog-index.json"),
  ]);

  const entries: SearchEntry[] = [];
  const seenPaths = new Set<string>();

  for (const p of productsMinimal) {
    const path = getProductPagePath(p.id);
    if (!path || seenPaths.has(path)) continue;
    seenPaths.add(path);
    entries.push({
      title: p.displayName ?? p.name,
      subtitle: `${p.category} · ${p.price} · ${p.purity}`,
      path,
      group: "Products",
      keywords: [p.name, p.displayName, p.category, p.peptideCategory, p.purity, PRODUCT_SYNONYMS[p.id]]
        .filter(Boolean)
        .join(" "),
    });
  }

  for (const e of RESEARCH_LIBRARY) {
    entries.push({
      title: e.title,
      subtitle: e.category,
      path: `/learn/${e.slug}`,
      group: "Research Library",
      keywords: [e.title, e.category, e.summary, ...e.synonyms].join(" "),
    });
  }

  const posts = (blogIndex as { default?: { posts?: Array<Record<string, string>> }; posts?: Array<Record<string, string>> });
  const postList = posts.posts ?? posts.default?.posts ?? [];
  for (const post of postList) {
    entries.push({
      title: post.title,
      subtitle: post.category,
      path: `/blog/${post.slug}`,
      group: "Articles",
      keywords: [post.title, post.category, post.excerpt].filter(Boolean).join(" "),
    });
  }

  for (const page of STATIC_PAGES) {
    entries.push({
      title: page.title,
      subtitle: page.subtitle,
      path: page.path,
      group: "Pages",
      keywords: [page.title, page.subtitle, page.keywords].filter(Boolean).join(" "),
    });
  }

  cached = entries;
  return entries;
}

const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
/** Dash/space-insensitive form so "bpc157" matches "BPC-157" and vice versa. */
const compact = (s: string) => normalize(s).replace(/ /g, "");

export function searchEntries(entries: SearchEntry[], query: string, limit = 24): SearchEntry[] {
  const q = normalize(query);
  if (!q) return [];
  const terms = q.split(" ").filter(Boolean);

  const scored: Array<{ entry: SearchEntry; score: number }> = [];
  for (const entry of entries) {
    const title = normalize(entry.title);
    const titleTight = compact(entry.title);
    const hay = normalize(`${entry.title} ${entry.subtitle ?? ""} ${entry.keywords}`);
    const hayTight = compact(hay);
    let score = 0;
    let matchedAll = true;
    for (const term of terms) {
      const tight = compact(term);
      if (title.startsWith(term) || titleTight.startsWith(tight)) score += 40;
      else if (title.includes(term) || titleTight.includes(tight)) score += 25;
      else if (hay.includes(term) || hayTight.includes(tight)) score += 10;
      else {
        matchedAll = false;
        break;
      }
    }
    if (!matchedAll) continue;
    if (entry.group === "Products") score += 8;
    scored.push({ entry, score });
  }

  return scored
    .sort((a, b) => b.score - a.score || a.entry.title.length - b.entry.title.length)
    .slice(0, limit)
    .map((s) => s.entry);
}
