/**
 * Slug normalisation + landing-page integrity helpers.
 *
 * Used by the /buy/:slug landing-page system to guarantee that every active
 * product resolves to exactly one canonical URL and that no two products
 * ship duplicate slugs, titles, descriptions or research overviews.
 */

export const normalizeSlug = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export function findDuplicateProductSlugs(
  products: Array<{
    id: string;
    name: string;
    landing_page_slug?: string | null;
    slug?: string | null;
  }>
) {
  const slugMap = new Map<string, Array<{ id: string; name: string }>>();

  for (const product of products) {
    const rawSlug = product.landing_page_slug || product.slug || product.name;
    const normalizedSlug = normalizeSlug(rawSlug);

    const existing = slugMap.get(normalizedSlug) || [];
    existing.push({ id: product.id, name: product.name });
    slugMap.set(normalizedSlug, existing);
  }

  return Array.from(slugMap.entries())
    .filter(([, records]) => records.length > 1)
    .map(([slug, records]) => ({ slug, products: records }));
}

export function uniqueProductsById<T extends { id: string | number }>(
  products: T[]
): T[] {
  return Array.from(
    new Map(products.map((product) => [product.id, product])).values()
  );
}

export function auditLandingPageContent(
  products: Array<{
    id: string;
    name: string;
    landing_page_slug: string;
    seo_title?: string | null;
    seo_description?: string | null;
    short_description?: string | null;
    research_overview?: string | null;
  }>
) {
  const issues: string[] = [];
  const slugSet = new Set<string>();
  const titleSet = new Set<string>();
  const descriptionSet = new Set<string>();
  const overviewSet = new Set<string>();

  for (const product of products) {
    const slug = normalizeSlug(product.landing_page_slug || "");
    const title = product.seo_title?.trim().toLowerCase() || "";
    const description = product.seo_description?.trim().toLowerCase() || "";
    const overview = product.research_overview?.trim().toLowerCase() || "";

    if (!slug) {
      issues.push(`${product.name}: missing landing-page slug`);
    } else if (slugSet.has(slug)) {
      issues.push(`${product.name}: duplicate slug "${slug}"`);
    } else {
      slugSet.add(slug);
    }

    if (!title) {
      issues.push(`${product.name}: missing SEO title`);
    } else if (titleSet.has(title)) {
      issues.push(`${product.name}: duplicate SEO title`);
    } else {
      titleSet.add(title);
    }

    if (!description) {
      issues.push(`${product.name}: missing SEO description`);
    } else if (descriptionSet.has(description)) {
      issues.push(`${product.name}: duplicate SEO description`);
    } else {
      descriptionSet.add(description);
    }

    if (!overview) {
      issues.push(`${product.name}: missing research overview`);
    } else if (overviewSet.has(overview)) {
      issues.push(`${product.name}: duplicate research overview`);
    } else {
      overviewSet.add(overview);
    }
  }

  return issues;
}
