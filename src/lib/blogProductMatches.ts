export interface BlogProductCandidate {
  slug: string;
  name: string;
  href: string;
  aliases: readonly string[];
}

// Word boundaries avoid accidental matches such as NAD inside "gonadotropin"
// and VIP inside "viper". Common punctuation/spacing variants compare equally.
function normalize(value: string): string {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/\+/g, " plus ")
    .replace(/([a-z])(\d)/g, "$1 $2")
    .replace(/(\d)([a-z])/g, "$1 $2")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function contains(text: string, term: string): boolean {
  return term.length > 1 && ` ${text} `.includes(` ${term} `);
}

export function matchBlogProducts<T extends BlogProductCandidate>(
  catalog: readonly T[],
  post: { slug: string; title: string; keywords?: readonly string[] },
  limit = 4,
): T[] {
  const title = normalize(`${post.title} ${post.slug}`);
  const keywords = (post.keywords ?? []).map(normalize);
  const seen = new Set<string>();

  return catalog
    .filter((product) => {
      // Only canonical product destinations; never external or private URLs.
      if (!/^\/peptides\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(product.href)) return false;
      if (seen.has(product.href)) return false;
      seen.add(product.href);
      return true;
    })
    .map((product, index) => {
      const terms = Array.from(
        new Set([product.slug, product.name, ...product.aliases].map(normalize)),
      );
      const titleMatch = terms.some((term) => contains(title, term));
      const keywordMatch = keywords.some((keyword) =>
        terms.some((term) => contains(keyword, term)),
      );
      return { product, index, score: (titleMatch ? 10 : 0) + (keywordMatch ? 1 : 0) };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, Math.max(0, Math.min(4, Math.floor(limit) || 0)))
    .map(({ product }) => product);
}
