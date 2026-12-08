import { lazy, Suspense } from "react";
import { Link } from "@/lib/router-compat";
import { Header } from "@/components/Header";
import { SEO } from "@/components/SEO";
import { SITE_FACTS, RESEARCH_USE_DISCLAIMER } from "@/data/siteFacts";

const Footer = lazy(() => import("@/components/Footer").then((m) => ({ default: m.Footer })));

const SITE = SITE_FACTS.canonicalOrigin;

const BOILERPLATE_SHORT =
  "Amino Fuel Labs is a United States supplier of research-grade peptides sold strictly for laboratory research use. Every catalog item is published with third-party HPLC purity documentation and a batch certificate of analysis that anyone can read without an email gate.";

const BOILERPLATE_LONG =
  "Amino Fuel Labs supplies lyophilized research peptides to laboratories, independent researchers, and institutional buyers across the United States. The company publishes a public certificate of analysis library, third-party HPLC purity reports, handling and storage documentation, and an open research library covering compound chemistry and comparison data. All material is sold for in-vitro laboratory research only and is not intended for diagnosis or treatment.";

const TOPICS: { title: string; summary: string }[] = [
  {
    title: "How to read a peptide certificate of analysis",
    summary:
      "What an HPLC chromatogram actually shows, how lot numbers are matched to a vial, and the checks that separate a real COA from a template.",
  },
  {
    title: "Why research peptide pricing varies so widely",
    summary:
      "Raw material sourcing, fill accuracy, testing cost, and why identical labeling can mean very different documentation.",
  },
  {
    title: "Lyophilized vs reconstituted stability",
    summary:
      "Cold-chain handling, freeze-thaw cycles, light exposure, and what the storage literature supports.",
  },
  {
    title: "Research-use-only status explained",
    summary:
      "What the label means in practice, and how a research supplier differs from a compounding pharmacy.",
  },
];

const ASSETS: { label: string; href: string; note: string }[] = [
  { label: "Primary logo (PNG)", href: "/logo.png", note: "Full-colour logo on transparent background" },
  { label: "Primary logo (WebP)", href: "/logo.webp", note: "Compressed logo for web use" },
  { label: "App icon (512px)", href: "/favicon-512.png", note: "Square mark for avatars and article cards" },
];

const CITE_LINKS: { to: string; label: string }[] = [
  { to: "/lab-reports", label: "Third-party HPLC lab reports" },
  { to: "/coa", label: "Public certificate of analysis library" },
  { to: "/quality-testing", label: "Quality and testing methodology" },
  { to: "/reconstitution-guide", label: "Free peptide reconstitution calculator" },
  { to: "/learn", label: "Research library: compounds, guides, comparisons" },
  { to: "/editorial-policy", label: "Editorial policy and sourcing standards" },
  { to: "/about", label: "About Amino Fuel Labs" },
];

export default function PressPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: SITE_FACTS.legalName,
        url: SITE,
        email: SITE_FACTS.supportEmail,
        telephone: SITE_FACTS.supportPhone,
        description: BOILERPLATE_SHORT,
        logo: `${SITE}/logo.png`,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE },
          { "@type": "ListItem", position: 2, name: "Press & Media Kit", item: `${SITE}/press` },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Press & Media Kit | Amino Fuel Labs"
        description="Media kit for Amino Fuel Labs: company boilerplate, logo downloads, expert-source topics on peptide quality control, and citation-ready lab documentation."
        canonical="/press"
        keywords={["amino fuel labs press", "peptide expert source", "peptide media kit", "peptide industry commentary"]}
        jsonLd={jsonLd}
      />
      <Header />

      <main className="pt-24 pb-20 px-4">
        <div className="max-w-4xl mx-auto space-y-14">
          <header className="space-y-4">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground">
              Press &amp; Media Kit
            </h1>
            <p className="text-muted-foreground max-w-2xl">
              Everything a journalist, podcast producer, or publisher needs to write about, quote, or
              cite Amino Fuel Labs — including source material you can verify yourself.
            </p>
            <p className="text-sm text-muted-foreground">
              Media contact:{" "}
              <a href={`mailto:${SITE_FACTS.supportEmail}`} className="text-primary underline">
                {SITE_FACTS.supportEmail}
              </a>{" "}
              ·{" "}
              <a href={`tel:${SITE_FACTS.supportPhone.replace(/\D/g, "")}`} className="text-primary underline">
                {SITE_FACTS.supportPhone}
              </a>
            </p>
          </header>

          <section aria-labelledby="boilerplate" className="space-y-4">
            <h2 id="boilerplate" className="text-2xl font-semibold text-foreground">Company boilerplate</h2>
            <div className="rounded-xl border border-border bg-card/40 p-5 space-y-3">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Short (50 words)</h3>
              <p className="text-muted-foreground">{BOILERPLATE_SHORT}</p>
            </div>
            <div className="rounded-xl border border-border bg-card/40 p-5 space-y-3">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Long (100 words)</h3>
              <p className="text-muted-foreground">{BOILERPLATE_LONG}</p>
            </div>
          </section>

          <section aria-labelledby="expert" className="space-y-4">
            <h2 id="expert" className="text-2xl font-semibold text-foreground">Expert source topics</h2>
            <p className="text-muted-foreground">
              Available for on-record comment, interviews, and deadline questions on the following.
              We do not comment on human dosing, treatment, or medical outcomes.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              {TOPICS.map((t) => (
                <div key={t.title} className="rounded-xl border border-border bg-card/40 p-5">
                  <h3 className="font-semibold text-foreground">{t.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{t.summary}</p>
                </div>
              ))}
            </div>
            <p className="text-sm text-muted-foreground">
              Working on a story now? Send the angle and deadline through the{" "}
              <Link to="/partners/haro" className="text-primary underline">journalist request form</Link>, or
              book an interview via <Link to="/partners/podcasts" className="text-primary underline">podcast booking</Link>.
            </p>
          </section>

          <section aria-labelledby="assets" className="space-y-4">
            <h2 id="assets" className="text-2xl font-semibold text-foreground">Brand assets</h2>
            <ul className="space-y-3">
              {ASSETS.map((a) => (
                <li key={a.href} className="rounded-xl border border-border bg-card/40 p-4">
                  <a href={a.href} download className="font-medium text-primary underline">{a.label}</a>
                  <p className="text-sm text-muted-foreground">{a.note}</p>
                </li>
              ))}
            </ul>
            <p className="text-sm text-muted-foreground">
              Use the name “Amino Fuel Labs” in full on first mention. Please do not alter the logo colours,
              proportions, or add effects.
            </p>
          </section>

          <section aria-labelledby="cite" className="space-y-4">
            <h2 id="cite" className="text-2xl font-semibold text-foreground">Citation-ready source material</h2>
            <p className="text-muted-foreground">
              These pages are public, permanent, and safe to link from an article.
            </p>
            <ul className="grid gap-2 sm:grid-cols-2">
              {CITE_LINKS.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="text-primary underline">{l.label}</Link>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="embed" className="space-y-4">
            <h2 id="embed" className="text-2xl font-semibold text-foreground">Free tool you can republish</h2>
            <p className="text-muted-foreground">
              Our reconstitution calculator can be embedded on any site at no cost, provided the attribution
              link stays intact. Grab the code from the{" "}
              <Link to="/reconstitution-guide" className="text-primary underline">calculator page</Link>.
            </p>
          </section>

          <p className="rounded-xl border border-border bg-muted/20 p-5 text-sm text-muted-foreground">
            {RESEARCH_USE_DISCLAIMER}
          </p>
        </div>
      </main>

      <Suspense fallback={null}>
        <Footer />
      </Suspense>
    </div>
  );
}
