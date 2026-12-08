import { memo, useEffect } from 'react';
import { Link, Navigate, useParams } from '@/lib/router-compat';
import { Helmet } from "@/lib/helmet-compat";
import { SearchLandingPromotions } from '@/components/SearchLandingPromotions';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, CheckCircle, Shield, FileCheck, Truck, Beaker, FlaskConical } from 'lucide-react';
import { buyLandingMap } from '@/data/buyLandingPages';
import { RelatedArticles } from '@/components/RelatedArticles';
import { setRouteSEO } from '@/utils/setRouteSEO';

const BASE_URL = 'https://www.aminofuellabs.com';

const BuyLanding = memo(function BuyLanding() {
  const { slug } = useParams<{ slug: string }>();
  const page = slug ? buyLandingMap.get(slug) : undefined;
  if (!page) return <Navigate to="/research-peptides-for-sale" replace />;

  const canonicalUrl = `${BASE_URL}/buy/${page.slug}`;
  useEffect(() => {
    setRouteSEO({
      title: page.title,
      description: page.metaDescription,
      canonical: canonicalUrl,
    });
  }, [page.title, page.metaDescription, canonicalUrl]);
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: page.faqs.map(f => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  return (
    <>
      <Helmet>
        <title>{page.title}</title>
        <meta name="description" content={page.metaDescription} />
        <meta name="keywords" content={page.keywords.join(', ')} />
        <link rel="canonical" href={canonicalUrl} />
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
        <meta property="og:title" content={page.title} />
        <meta property="og:description" content={page.metaDescription} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:type" content="product" />
        <meta property="og:site_name" content="Amino Fuel Labs" />
        <meta property="og:image" content="https://www.aminofuellabs.com/og-image.png" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@AminoFuelLabs" />
        <meta name="twitter:title" content={page.title} />
        <meta name="twitter:description" content={page.metaDescription} />
        <meta name="twitter:image" content="https://www.aminofuellabs.com/og-image.png" />
      </Helmet>

      <div className="min-h-screen bg-background">
        <SearchLandingPromotions>
          {(announcementVisible) => (
        <div>
        <section className={`relative ${announcementVisible ? "pt-32" : "pt-24"} pb-16`}>
          <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-transparent to-transparent" />
          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-4xl mx-auto text-center">
              <Badge className="mb-4 bg-primary/20 text-primary border-primary/30">{page.badge}</Badge>
              <h1 className="text-4xl md:text-6xl font-display text-foreground mb-6">{page.h1}</h1>
              <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">{page.subhead}</p>
              <div className="flex flex-wrap justify-center gap-4">
                <Button asChild size="lg">
                  <Link to={page.primaryCtaHref}>{page.primaryCtaLabel} <ArrowRight className="ml-2 h-4 w-4" /></Link>
                </Button>
                {page.secondaryCtaHref && page.secondaryCtaLabel && (
                  <Button asChild size="lg" variant="outline">
                    <Link to={page.secondaryCtaHref}><FileCheck className="mr-2 h-4 w-4" /> {page.secondaryCtaLabel}</Link>
                  </Button>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="py-10 bg-muted/30 border-y border-border">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 w-full max-w-[1440px] 2xl:max-w-[1600px] mx-auto text-center">
              {page.highlights.map((h, i) => (
                <div key={i} className="flex items-center justify-center gap-2 text-sm font-medium text-foreground">
                  <CheckCircle className="h-5 w-5 text-primary flex-shrink-0" />
                  <span>{h}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto prose prose-invert max-w-none">
              <p className="text-lg text-muted-foreground leading-relaxed">{page.intro}</p>

              <h2 className="text-3xl font-display text-foreground mt-12 mb-6">Why researchers buy here</h2>
              <ul className="space-y-3">
                {page.whyBuyHere.map((b, i) => (
                  <li key={i} className="flex items-start gap-3 text-muted-foreground">
                    <Shield className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>

              <h2 className="text-3xl font-display text-foreground mt-12 mb-6">Mechanism of action</h2>
              <p className="text-muted-foreground leading-relaxed">{page.mechanism}</p>

              <h2 className="text-3xl font-display text-foreground mt-12 mb-6">Research summary (2026)</h2>
              <p className="text-muted-foreground leading-relaxed">{page.researchSummary}</p>

              {page.comparison && (
                <>
                  <h2 className="text-3xl font-display text-foreground mt-12 mb-6">Side-by-side comparison</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left p-3 text-foreground">Feature</th>
                          <th className="text-left p-3 text-primary">{page.comparison.headerUs}</th>
                          <th className="text-left p-3 text-muted-foreground">{page.comparison.headerThem}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {page.comparison.rows.map((r, i) => (
                          <tr key={i} className="border-b border-border/50">
                            <td className="p-3 font-medium text-foreground">{r.feature}</td>
                            <td className="p-3 text-foreground">{r.us}</td>
                            <td className="p-3 text-muted-foreground">{r.them}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="text-muted-foreground mt-4">{page.comparison.summary}</p>
                </>
              )}

              <h2 className="text-3xl font-display text-foreground mt-12 mb-6">Research dosing reference</h2>
              <p className="text-muted-foreground leading-relaxed">{page.dosingResearch}</p>

              {page.stacks && (
                <>
                  <h2 className="text-3xl font-display text-foreground mt-12 mb-6">Common research stacks</h2>
                  <p className="text-muted-foreground leading-relaxed">{page.stacks}</p>
                </>
              )}

              <h2 className="text-3xl font-display text-foreground mt-12 mb-6">Quality guarantee</h2>
              <p className="text-muted-foreground leading-relaxed">{page.qualityGuarantee}</p>

              {page.secondaryCtaHref && (
                <Card className="mt-10 bg-primary/5 border-primary/30">
                  <CardContent className="p-6 md:p-8">
                    <div className="flex flex-col md:flex-row md:items-center gap-6">
                      <div className="flex items-center justify-center w-16 h-16 rounded-full bg-primary/15 flex-shrink-0">
                        <FlaskConical className="h-8 w-8 text-primary" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-semibold text-foreground mb-1">Independent Certificate of Analysis</h3>
                        <p className="text-muted-foreground text-sm">
                          Every batch ships with a third-party HPLC and mass-spectrometry COA. Review the latest report before you order.
                        </p>
                      </div>
                      <Button asChild size="lg" className="flex-shrink-0">
                        <Link to={page.secondaryCtaHref}>
                          <FileCheck className="mr-2 h-4 w-4" /> {page.secondaryCtaLabel ?? 'View COA'}
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              <h2 className="text-3xl font-display text-foreground mt-12 mb-6">Shipping & support</h2>
              <p className="text-muted-foreground leading-relaxed">{page.shippingPolicy}</p>

              <h2 className="text-3xl font-display text-foreground mt-12 mb-6">FAQs</h2>
              <div className="space-y-6">
                {page.faqs.map((f, i) => (
                  <Card key={i} className="bg-muted/30 border-border">
                    <CardContent className="p-6">
                      <h3 className="text-lg font-semibold text-foreground mb-2">{f.q}</h3>
                      <p className="text-muted-foreground">{f.a}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="py-12 bg-muted/30">
          <div className="container mx-auto px-4 max-w-4xl">
            <h2 className="text-2xl font-display mb-6 text-foreground">Related research peptides</h2>
            <div className="flex flex-wrap gap-3">
              {page.relatedPeptides.map((r, i) => (
                <Button key={i} asChild variant="outline" size="sm">
                  <Link to={r.href}>{r.label}</Link>
                </Button>
              ))}
              {page.relatedSlugs.filter(s => buyLandingMap.has(s)).map((s, i) => (
                <Button key={`b-${i}`} asChild variant="ghost" size="sm">
                  <Link to={`/buy/${s}`}>Buy {buyLandingMap.get(s)!.h1.replace(/^Buy /, '').split(' — ')[0]}</Link>
                </Button>
              ))}
            </div>
          </div>
        </section>

        <RelatedArticles peptideSlug={page.slug} heading={`${page.h1.replace(/^Buy /, '').split(' — ')[0]} Research Library`} />

        <section className="py-16">
          <div className="container mx-auto px-4 max-w-4xl text-center">
            <p className="text-2xl font-semibold mb-2">Every lot ships with its third-party COA</p>
            <p className="text-muted-foreground mb-8">
              Purity by reversed-phase HPLC and identity by mass spectrometry, matched to the lot number on your vial.
            </p>
            <Button asChild size="lg">
              <Link to={page.primaryCtaHref}>{page.primaryCtaLabel} <Truck className="ml-2 h-4 w-4" /></Link>
            </Button>
          </div>
        </section>

        </div>
          )}
        </SearchLandingPromotions>
        <Footer />
      </div>
    </>
  );
});

export default BuyLanding;