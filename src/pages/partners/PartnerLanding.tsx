import { memo, useMemo, useState, type FormEvent } from 'react';
import { Link, Navigate, useParams } from '@/lib/router-compat';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Mail, ArrowRight, FileCheck } from 'lucide-react';
import { Helmet } from "@/lib/helmet-compat";
import { outreachChannelMap, type OutreachChannel } from '@/data/outreachChannels';

const CONTACT_EMAIL = 'support@aminofuellabs.com';
const BASE_URL = 'https://www.aminofuellabs.com';

const buildMailto = (channel: OutreachChannel, values: Record<string, string>) => {
  const lines = channel.formFields
    .map((f) => `${f.label}: ${values[f.name] ?? ''}`)
    .join('\n');
  const body = `Channel: ${channel.label}\n\n${lines}\n\n— Sent from ${BASE_URL}/partners/${channel.slug}`;
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(channel.emailSubject)}&body=${encodeURIComponent(body)}`;
};

const PartnerLanding = memo(function PartnerLanding() {
  const { slug } = useParams<{ slug: string }>();
  const channel = slug ? outreachChannelMap.get(slug) : undefined;

  const initial = useMemo<Record<string, string>>(() => {
    if (!channel) return {};
    return Object.fromEntries(channel.formFields.map((f) => [f.name, '']));
  }, [channel]);

  const [values, setValues] = useState<Record<string, string>>(initial);
  const [submitted, setSubmitted] = useState(false);

  if (!channel) return <Navigate to="/partners" replace />;

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    window.location.href = buildMailto(channel, values);
    setSubmitted(true);
  };

  const setField = (name: string, v: string) =>
    setValues((prev) => ({ ...prev, [name]: v }));

  const canonical = `${BASE_URL}/partners/${channel.slug}`;
  const title = `${channel.label} — Amino Fuel Labs Partner Program`;
  const description = channel.subhead;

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
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: BASE_URL },
            { '@type': 'ListItem', position: 2, name: 'Partners', item: `${BASE_URL}/partners` },
            { '@type': 'ListItem', position: 3, name: channel.label, item: canonical },
          ],
        })}</script>
      </Helmet>

      <div className="min-h-screen bg-background">
        <Header />

        <section className="relative pt-24 pb-12 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-transparent to-transparent" />
          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-3xl mx-auto text-center">
              <Badge className="bg-primary/20 text-primary border-primary/30 mb-4">
                Partner Program · {channel.label}
              </Badge>
              <h1 className="text-3xl md:text-5xl font-display text-foreground mb-5">
                {channel.hero}
              </h1>
              <p className="text-lg text-muted-foreground mb-8">{channel.subhead}</p>
              <div className="flex flex-wrap justify-center gap-3">
                <Button size="lg" asChild>
                  <a href="#pitch-form">
                    Send your pitch <ArrowRight className="ml-2 h-4 w-4" />
                  </a>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link to="/lab-reports">
                    <FileCheck className="mr-2 h-4 w-4" /> View COA library
                  </Link>
                </Button>
              </div>
              <p className="text-sm text-muted-foreground mt-6">
                Who this is for: {channel.who}
              </p>
            </div>
          </div>
        </section>

        <section className="py-12 bg-muted/30">
          <div className="w-full max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-14">
            <h2 className="text-2xl md:text-3xl font-display mb-8 text-center">
              What we offer
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {channel.offers.map((o, i) => (
                <Card key={i} className="bg-card border-border">
                  <CardContent className="p-5 flex gap-3">
                    <CheckCircle className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-foreground">{o}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="py-12">
          <div className="w-full max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-14">
            <h2 className="text-2xl md:text-3xl font-display mb-8 text-center">
              Pitch angles ready to go
            </h2>
            <div className="grid md:grid-cols-2 gap-5">
              {channel.angles.map((a, i) => (
                <Card key={i} className="bg-card border-border">
                  <CardContent className="p-6">
                    <h3 className="text-lg font-semibold text-foreground mb-2">
                      {a.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">{a.summary}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="py-12 bg-muted/30">
          <div className="container mx-auto px-4 max-w-3xl">
            <h2 className="text-2xl md:text-3xl font-display mb-6 text-center">
              Why partner with Amino Fuel Labs
            </h2>
            <ul className="space-y-3">
              {channel.proof.map((p, i) => (
                <li key={i} className="flex gap-3 text-muted-foreground">
                  <CheckCircle className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="pitch-form" className="py-16">
          <div className="container mx-auto px-4 max-w-2xl">
            <div className="text-center mb-8">
              <h2 className="text-2xl md:text-3xl font-display mb-3">
                Send your pitch
              </h2>
              <p className="text-muted-foreground">{channel.formIntro}</p>
            </div>

            <Card className="bg-card border-border">
              <CardContent className="p-6 md:p-8">
                {submitted ? (
                  <div className="text-center py-6">
                    <Mail className="h-10 w-10 text-primary mx-auto mb-3" />
                    <h3 className="text-xl font-semibold mb-2">Your email client just opened</h3>
                    <p className="text-muted-foreground mb-4">
                      If nothing happened, email us directly at{' '}
                      <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary underline">
                        {CONTACT_EMAIL}
                      </a>
                      .
                    </p>
                    <Button variant="outline" onClick={() => setSubmitted(false)}>
                      Send another
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    {channel.formFields.map((f) => (
                      <div key={f.name} className="space-y-2">
                        <Label htmlFor={f.name}>
                          {f.label}
                          {f.required && <span className="text-destructive ml-1">*</span>}
                        </Label>
                        {f.type === 'textarea' ? (
                          <Textarea
                            id={f.name}
                            required={f.required}
                            rows={f.rows ?? 4}
                            maxLength={2000}
                            placeholder={f.placeholder}
                            value={values[f.name] ?? ''}
                            onChange={(e) => setField(f.name, e.target.value)}
                          />
                        ) : f.type === 'select' ? (
                          <select
                            id={f.name}
                            required={f.required}
                            value={values[f.name] ?? ''}
                            onChange={(e) => setField(f.name, e.target.value)}
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                          >
                            <option value="">Select…</option>
                            {f.options.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <Input
                            id={f.name}
                            type={f.type}
                            required={f.required}
                            maxLength={f.type === 'email' ? 255 : 500}
                            placeholder={f.placeholder}
                            value={values[f.name] ?? ''}
                            onChange={(e) => setField(f.name, e.target.value)}
                          />
                        )}
                      </div>
                    ))}
                    <Button type="submit" size="lg" className="w-full">
                      <Mail className="mr-2 h-4 w-4" /> Send pitch
                    </Button>
                    <p className="text-xs text-muted-foreground text-center">
                      Opens your email client pre-filled. Or write directly to{' '}
                      <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary underline">
                        {CONTACT_EMAIL}
                      </a>
                      .
                    </p>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>
        </section>

        <Footer />
      </div>
    </>
  );
});

export default PartnerLanding;