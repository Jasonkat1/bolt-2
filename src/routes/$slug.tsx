import { safeImport } from "@/lib/safeImport";
import { createFileRoute, lazyRouteComponent, notFound, redirect } from "@tanstack/react-router";
import NotFound from "@/pages/NotFound";
import { pageHead } from "@/lib/staticRouteHead";
import { CANONICAL_REDIRECTS } from "@/data/canonicalRedirects";

/**
 * Top-level single-segment dispatcher (static routes always win over $slug):
 * 1. Legacy single-segment aliases → 301 (ported from App.tsx redirect routes)
 * 2. Legacy product keyword URLs from PRODUCT_REDIRECTS → 301 to /buy/:slug
 * 3. Data-driven SEO landing pages → SEOLandingPage
 * 4. Anything else → NotFound
 */
const STATIC_ALIASES: Record<string, string> = {
  index: "/",
  home: "/",
  shop: "/research-peptides-for-sale",
  "shop-by-peptide": "/research-peptides-for-sale",
  "research-peptides": "/research-peptides-for-sale",
  "buy-peptides": "/research-peptides-for-sale",
  "buy-lab-tested-peptides": "/research-peptides-for-sale",
  "peptide-reconstitution-calculator": "/reconstitution-guide",
  "dosage-calculator": "/reconstitution-guide",
  peptides: "/research-peptides-for-sale",
  resources: "/peptide-info",
  blogs: "/blog",
  "terms-and-conditions": "/terms",
  privacy: "/privacy-policy",
  refunds: "/refund-policy",
  "return-policy": "/refund-policy",
};

export const Route = createFileRoute("/$slug")({
  loader: async ({ params }) => {
    const consolidated = CANONICAL_REDIRECTS[`/${params.slug}`];
    if (consolidated) {
      throw redirect({ href: consolidated, statusCode: 301 });
    }
    const alias = STATIC_ALIASES[params.slug];
    if (alias) {
      throw redirect({ href: alias, statusCode: 301 });
    }
    const [{ PRODUCT_REDIRECTS }, { SEO_LANDING_PAGES }] = await Promise.all([
      import("@/data/productRedirects"),
      import("@/data/seoLandingPages"),
    ]);
    const productTarget = PRODUCT_REDIRECTS[`/${params.slug}`];
    if (productTarget) {
      throw redirect({ href: productTarget, statusCode: 301 });
    }
    const page = SEO_LANDING_PAGES.find((candidate) => candidate.slug === params.slug);
    // Unknown single-segment URL: must be a real HTTP 404, never a soft 404.
    if (!page) {
      throw notFound();
    }
    return page;
  },
  head: ({ loaderData: page }) => {
    if (!page) {
      return pageHead({ title: "Page Not Found", noindex: true });
    }
    const base = pageHead({
      title: page.title,
      description: page.description,
      canonical: `/${page.slug}`,
    });
    const SITE = "https://www.aminofuellabs.com";
    const canonical = `${SITE}/${page.slug}`;
    return {
      ...base,
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: page.faqs.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          }),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: SITE },
              { "@type": "ListItem", position: 2, name: "Research Peptides", item: `${SITE}/research-peptides-for-sale` },
              { "@type": "ListItem", position: 3, name: page.breadcrumbLabel, item: canonical },
            ],
          }),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: page.h1,
            description: page.description,
            url: canonical,
            isPartOf: { "@type": "WebSite", name: "Amino Fuel Labs", url: SITE },
          }),
        },
      ],
    };
  },
  notFoundComponent: NotFound,
  component: lazyRouteComponent(() => safeImport(() => import("@/pages/SEOLandingPage"))),
});
