import { memo } from 'react';
import { Link } from '@/lib/router-compat';
import { Helmet } from "@/lib/helmet-compat";
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowRight } from 'lucide-react';
import { OUTREACH_CHANNELS } from '@/data/outreachChannels';

const BASE_URL = 'https://www.aminofuellabs.com';

const PartnersIndex = memo(function PartnersIndex() {
  const canonical = `${BASE_URL}/partners`;
  const title = 'Partner With Amino Fuel Labs — Guest Posts, Podcasts, Media';
  const description = 'Five ways to partner with Amino Fuel Labs: guest post contributions, podcast guesting, HARO source quotes, Reddit AMAs, and Quora expert answers.';
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: title,
    description,
    url: canonical,
    isPartOf: { '@type': 'WebSite', name: 'Amino Fuel Labs', url: BASE_URL },
  };
  return (
    <>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={canonical} />
        <meta name="robots" content="index, follow" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={canonical} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Amino Fuel Labs" />
        <meta property="og:image" content={`${BASE_URL}/og-image.png`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@AminoFuelLabs" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={`${BASE_URL}/og-image.png`} />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>
      <div className="min-h-screen bg-background">
        <Header />
        <section className="pt-24 pb-12">
          <div className="container mx-auto px-4 max-w-4xl text-center">
            <Badge className="bg-primary/20 text-primary border-primary/30 mb-4">
              Partner Program
            </Badge>
            <h1 className="text-3xl md:text-5xl font-display text-foreground mb-5">
              Work with Amino Fuel Labs
            </h1>
            <p className="text-lg text-muted-foreground">
              Pick the channel that fits — every pitch goes straight to the founder.
            </p>
          </div>
        </section>

        <section className="pb-20">
          <div className="w-full max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-14">
            <div className="grid md:grid-cols-2 gap-5">
              {OUTREACH_CHANNELS.map((c) => (
                <Link key={c.slug} to={`/partners/${c.slug}`} className="group">
                  <Card className="bg-card border-border h-full transition-all group-hover:border-primary/50">
                    <CardContent className="p-6">
                      <h2 className="text-xl font-semibold text-foreground mb-2 flex items-center gap-2">
                        {c.label}
                        <ArrowRight className="h-4 w-4 text-primary transition-transform group-hover:translate-x-1" />
                      </h2>
                      <p className="text-sm text-muted-foreground">{c.subhead}</p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>
        <Footer />
      </div>
    </>
  );
});

export default PartnersIndex;