import { Link, useParams } from "@/lib/router-compat";
import { SearchLandingPromotions } from "@/components/SearchLandingPromotions";
import { Footer } from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import NotFound from "@/pages/NotFound";
import { getCategoryHub, CATEGORY_HUBS } from "@/data/categoryHubs";
import { SITE_FACTS, RESEARCH_USE_DISCLAIMER } from "@/data/siteFacts";

const money = (v: number) => `$${v.toFixed(2)}`;

export default function CategoryHubPage() {
  const { category } = useParams<{ category: string }>();
  const hub = getCategoryHub(category);
  if (!hub) return <NotFound />;

  const url = `${SITE_FACTS.canonicalOrigin}/research-peptides/${hub.slug}`;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": url,
      name: hub.h1,
      description: hub.description,
      url,
      isPartOf: {
        "@type": "WebSite",
        name: SITE_FACTS.legalName,
        url: SITE_FACTS.canonicalOrigin,
      },
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: hub.products.length,
        itemListElement: hub.products.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: p.displayName || p.name,
          url: p.canonicalUrl,
        })),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_FACTS.canonicalOrigin },
        {
          "@type": "ListItem",
          position: 2,
          name: "Research peptides",
          item: `${SITE_FACTS.canonicalOrigin}/research-products`,
        },
        { "@type": "ListItem", position: 3, name: hub.h1, item: url },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: hub.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <SearchLandingPromotions>
        {(announcementVisible) => (
      <main className={`container mx-auto px-4 ${announcementVisible ? "pt-36" : "pt-28"} pb-16`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted-foreground">
          <ol className="flex flex-wrap items-center gap-2">
            <li><Link to="/" className="hover:text-primary">Home</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link to="/research-products" className="hover:text-primary">Research peptides</Link></li>
            <li aria-hidden="true">/</li>
            <li className="text-foreground">{hub.h1}</li>
          </ol>
        </nav>

        <header className="max-w-3xl">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">{hub.h1}</h1>
          <p className="text-muted-foreground leading-relaxed">{hub.intro}</p>
          <p className="mt-3 text-sm text-muted-foreground">
            Browse the products currently included in this category:{" "}
            {hub.products.map((product, index) => (
              <span key={product.slug}>
                {index > 0 ? ", " : ""}
                <Link to={new URL(product.canonicalUrl).pathname} className="text-primary hover:underline">
                  {product.shortName}
                </Link>
              </span>
            ))}
            .
          </p>
          <p className="mt-4 text-xs text-muted-foreground">
            {hub.products.length} active compounds
            {hub.priceFrom > 0 && (
              <> · {money(hub.priceFrom)}–{money(hub.priceTo)} per listed item</>
            )}
          </p>
        </header>

        <section aria-labelledby="products-heading" className="mt-10">
          <h2 id="products-heading" className="text-2xl font-semibold mb-6">
            Compounds in this category
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {hub.products.map((p) => {
              const strengths = p.variants.map((v) => v.label).join(" · ");
              const prices = p.variants.map((v) => v.price);
              const low = Math.min(...prices);
              const high = Math.max(...prices);
              const inStock = p.variants.some((v) => v.inStock);
              return (
                <Card key={p.slug} className="h-full">
                  <CardContent className="p-5 flex h-full flex-col gap-3">
                    <h3 className="text-lg font-semibold">
                      <Link to={new URL(p.canonicalUrl).pathname} className="hover:text-primary">
                        {p.displayName || p.name}
                      </Link>
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-3">
                      {p.seoDescription}
                    </p>
                    <dl className="text-xs text-muted-foreground space-y-1">
                      <div>
                        <dt className="inline font-medium">Strengths: </dt>
                        <dd className="inline">{strengths}</dd>
                      </div>
                      <div>
                        <dt className="inline font-medium">Form: </dt>
                        <dd className="inline">{p.form}</dd>
                      </div>
                    </dl>
                    <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
                      <span className="font-semibold">
                        {low === high ? money(low) : `${money(low)} – ${money(high)}`}
                      </span>
                      <Badge variant={inStock ? "secondary" : "outline"}>
                        {inStock ? "In stock" : "Out of stock"}
                      </Badge>
                    </div>
                    {p.variants.length > 1 && (
                      <ul className="space-y-2 text-xs" aria-label={`${p.shortName} sizes and certificates`}>
                        {p.variants.map((variant) => (
                          <li key={variant.id} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-medium">{variant.label}</span>
                            <span>{money(variant.price)}</span>
                            <span className="text-muted-foreground">
                              {variant.inStock ? "In stock" : "Out of stock"}
                            </span>
                            <Link
                              to={variant.coaUrl}
                              aria-label={`${p.shortName} ${variant.label} Certificate of Analysis`}
                              className="text-primary hover:underline"
                            >
                              View COA
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                    <div className="flex flex-wrap gap-3 text-sm">
                      <Link to={new URL(p.canonicalUrl).pathname} className="text-primary hover:underline">
                        View product
                      </Link>
                      {p.variants.length === 1 && (
                        <Link to={p.variants[0].coaUrl} className="text-primary hover:underline">
                          Certificate of Analysis
                        </Link>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="references-heading" className="mt-12">
          <h2 id="references-heading" className="text-2xl font-semibold mb-4">
            Research references
          </h2>
          <ul className="list-disc pl-5 space-y-2 text-sm">
            {hub.references.map((r) => (
              <li key={r.href}>
                <Link to={r.href} className="text-primary hover:underline">
                  {r.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="faq-heading" className="mt-12 max-w-3xl">
          <h2 id="faq-heading" className="text-2xl font-semibold mb-4">
            Frequently asked questions
          </h2>
          <div className="space-y-5">
            {hub.faqs.map((f) => (
              <div key={f.q}>
                <h3 className="font-medium">{f.q}</h3>
                <p className="text-sm text-muted-foreground mt-1">{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="other-categories" className="mt-12">
          <h2 id="other-categories" className="text-xl font-semibold mb-3">
            Other research categories
          </h2>
          <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
            {CATEGORY_HUBS.filter((h) => h.slug !== hub.slug).map((h) => (
              <li key={h.slug}>
                <Link
                  to={`/research-peptides/${h.slug}`}
                  className="text-primary hover:underline"
                >
                  {h.h1}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <p className="mt-12 text-xs text-muted-foreground border-t border-border pt-6">
          {RESEARCH_USE_DISCLAIMER}
        </p>
      </main>
        )}
      </SearchLandingPromotions>
      <Footer />
    </div>
  );
}
