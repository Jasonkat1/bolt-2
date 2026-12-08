import { lazy, Suspense } from "react";
import { Link } from "@/lib/router-compat";
import { useLoaderData } from "@tanstack/react-router";
import { Helmet } from "@/lib/helmet-compat";
import { SearchLandingPromotions } from "@/components/SearchLandingPromotions";
import { SEO_LANDING_SHARED_LINKS } from "@/data/seoLandingPages";

const Footer = lazy(() => import("@/components/Footer").then((m) => ({ default: m.Footer })));

const SITE = "https://www.aminofuellabs.com";

export default function SEOLandingPage() {
  const page = useLoaderData({ from: "/$slug" });

  const canonical = `${SITE}/${page.slug}`;




  const { COA_LINK, SHOP_LINK, FAQ_LINK } = SEO_LANDING_SHARED_LINKS;

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{page.title}</title>
        <meta name="description" content={page.description} />
        <link rel="canonical" href={canonical} />
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
        <meta property="og:title" content={page.title} />
        <meta property="og:description" content={page.description} />
        <meta property="og:url" content={canonical} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Amino Fuel Labs" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={page.title} />
        <meta name="twitter:description" content={page.description} />
      </Helmet>

      <SearchLandingPromotions>
        {(announcementVisible) => (
      <main className={`${announcementVisible ? "pt-32" : "pt-24"} pb-16`}>
        <article className="container mx-auto max-w-4xl px-4">
          {/* Dark card with bright white text */}
          <div className="bg-card/60 text-white rounded-2xl shadow-lg border border-white/10 p-6 md:p-10 space-y-8">
            <nav aria-label="Breadcrumb" className="text-sm text-white">
              <ol className="flex flex-wrap gap-2">
                <li><Link to="/" className="hover:underline text-white">Home</Link></li>
                <li aria-hidden>/</li>
                <li><Link to="/research-peptides-for-sale" className="hover:underline text-white">Research Peptides</Link></li>
                <li aria-hidden>/</li>
                <li className="text-white">{page.breadcrumbLabel}</li>
              </ol>
            </nav>

            <header className="space-y-4">
              <h1 className="text-3xl md:text-4xl font-bold text-white">{page.h1}</h1>
              <p className="text-base md:text-lg leading-relaxed text-white">{page.intro}</p>
            </header>

            <section className="space-y-8">
              {page.sections.map((s) => (
                <div key={s.heading}>
                  <h2 className="text-xl md:text-2xl font-semibold text-white mb-2">{s.heading}</h2>
                  <p className="text-base leading-relaxed text-white">{s.body}</p>
                  {s.contextualLink && (
                    <p className="mt-3 text-base leading-relaxed text-foreground">
                      {s.contextualLink.before}
                      <Link to={s.contextualLink.href} className="underline underline-offset-4">{s.contextualLink.label}</Link>
                      {s.contextualLink.after}
                    </p>
                  )}
                </div>
              ))}
            </section>

            {/* Internal link cards */}
            <section aria-labelledby="related-links" className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {page.productLinks && page.productLinks.length > 0 && (
                <div className="border border-white/15 rounded-xl p-5">
                  <h2 id="related-links" className="text-lg font-semibold text-white mb-3">Related research peptides</h2>
                  <ul className="space-y-2">
                    {page.productLinks.map((l) => (
                      <li key={l.href}>
                        <Link to={l.href} className="text-white underline hover:text-white/80">{l.label}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {page.blogLinks && page.blogLinks.length > 0 && (
                <div className="border border-white/15 rounded-xl p-5">
                  <h2 className="text-lg font-semibold text-white mb-3">Related research articles</h2>
                  <ul className="space-y-2">
                    {page.blogLinks.map((l) => (
                      <li key={l.href}>
                        <Link to={l.href} className="text-white underline hover:text-white/80">{l.label}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="border border-white/15 rounded-xl p-5">
                <h2 className="text-lg font-semibold text-white mb-3">Lab reports & documentation</h2>
                <ul className="space-y-2">
                  <li><Link to={COA_LINK.href} className="text-white underline hover:text-white/80">{COA_LINK.label}</Link></li>
                  <li><Link to="/peptide-certificate-of-analysis" className="text-white underline hover:text-white/80">Peptide COA library</Link></li>
                </ul>
              </div>

              <div className="border border-white/15 rounded-xl p-5">
                <h2 className="text-lg font-semibold text-white mb-3">Shop & FAQ</h2>
                <ul className="space-y-2">
                  <li><Link to={SHOP_LINK.href} className="text-white underline hover:text-white/80">{SHOP_LINK.label}</Link></li>
                  <li><Link to={FAQ_LINK.href} className="text-white underline hover:text-white/80">{FAQ_LINK.label}</Link></li>
                </ul>
              </div>
            </section>

            {/* FAQ */}
            <section aria-labelledby="faq-heading" className="space-y-4">
              <h2 id="faq-heading" className="text-xl md:text-2xl font-semibold text-white">Frequently asked questions</h2>
              <div className="space-y-4">
                {page.faqs.map((f) => (
                  <div key={f.q}>
                    <h3 className="font-semibold text-white">{f.q}</h3>
                    <p className="text-white">{f.a}</p>
                  </div>
                ))}
              </div>
            </section>

            <aside className="border-t border-white/15 pt-6">
              <p className="text-sm text-white">
                <strong className="text-white">Research Use Only.</strong> All products and information on this page are intended for laboratory research only. Not for human consumption. Not intended to treat, cure, diagnose, heal, or prevent any disease.
              </p>
            </aside>
          </div>
        </article>
      </main>
        )}
      </SearchLandingPromotions>

      <Suspense fallback={null}>
        <Footer />
      </Suspense>
    </div>
  );
}