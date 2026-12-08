import { lazy, Suspense, useMemo, useState } from "react";
import { Header } from "@/components/Header";
import { SEO } from "@/components/SEO";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link } from "@/lib/router-compat";

const Footer = lazy(() => import("@/components/Footer").then((m) => ({ default: m.Footer })));

const SITE = "https://www.aminofuellabs.com";

const FAQS: Array<{ q: string; a: string }> = [
  {
    q: "What is peptide reconstitution?",
    a: "Reconstitution is the laboratory process of dissolving a lyophilized (freeze-dried) peptide powder in a sterile diluent — most commonly bacteriostatic water — so the material can be measured accurately in solution for in-vitro research work.",
  },
  {
    q: "How do you calculate research peptide concentration?",
    a: "Concentration equals the vial's peptide mass divided by the volume of diluent added. A 10 mg vial reconstituted with 2 mL of bacteriostatic water yields 5 mg/mL, or 5,000 mcg per mL.",
  },
  {
    q: "How many units on a U-100 syringe equal a given volume?",
    a: "A standard U-100 syringe is graduated so that 100 units equal 1 mL. Multiply the volume in mL by 100 to convert to syringe units — 0.25 mL is 25 units.",
  },
  {
    q: "Which diluent should be used?",
    a: "Bacteriostatic water is standard for multi-draw laboratory storage because the benzyl alcohol content limits microbial growth. Some poorly water-soluble compounds, such as SLU-PP-332, are prepared with a half DMSO and half bacteriostatic water mixture.",
  },
  {
    q: "How should reconstituted research peptides be stored?",
    a: "Keep reconstituted vials refrigerated at 2–8 °C, protected from light, and avoid repeated freeze-thaw cycles. Lyophilized powder is far more stable and should stay frozen until the day of reconstitution.",
  },
];

const STEPS: Array<{ name: string; text: string }> = [
  { name: "Equilibrate the vial", text: "Let the lyophilized vial reach room temperature before opening so condensation does not form on the powder." },
  { name: "Sanitize both stoppers", text: "Wipe the peptide vial stopper and the bacteriostatic water stopper with an alcohol prep pad and allow them to dry." },
  { name: "Draw the diluent", text: "Withdraw the calculated volume of bacteriostatic water into a sterile syringe." },
  { name: "Add slowly down the wall", text: "Angle the needle so the diluent runs down the inside wall of the vial rather than striking the powder directly." },
  { name: "Dissolve without shaking", text: "Swirl gently or let the vial stand until the solution is clear. Never shake — agitation shears peptide bonds." },
  { name: "Label and refrigerate", text: "Record the concentration and reconstitution date on the vial, then store at 2–8 °C away from light." },
];

const CHART: Array<{ mg: number; ml: number }> = [
  { mg: 2, ml: 1 },
  { mg: 5, ml: 1 },
  { mg: 5, ml: 2 },
  { mg: 10, ml: 1 },
  { mg: 10, ml: 2 },
  { mg: 10, ml: 3 },
  { mg: 15, ml: 3 },
  { mg: 20, ml: 2 },
  { mg: 30, ml: 3 },
  { mg: 50, ml: 5 },
];

const EMBED_CODE = `<iframe src="${SITE}/embed/reconstitution-calculator" width="100%" height="420" style="border:1px solid #e5e5e5;border-radius:12px" title="Peptide Reconstitution Calculator by Amino Fuel Labs" loading="lazy"></iframe>
<p style="font-size:12px">Calculator by <a href="${SITE}/reconstitution-guide">Amino Fuel Labs</a></p>`;

function fmt(n: number, digits = 2) {
  if (!isFinite(n)) return "—";
  return Number(n.toFixed(digits)).toLocaleString();
}

export default function ReconstitutionGuide() {
  const [vialMg, setVialMg] = useState("10");
  const [waterMl, setWaterMl] = useState("2");
  const [targetMcg, setTargetMcg] = useState("250");

  const { concMgMl, concMcgMl, drawMl, drawUnits } = useMemo(() => {
    const mg = parseFloat(vialMg);
    const ml = parseFloat(waterMl);
    const mcg = parseFloat(targetMcg);
    const conc = mg > 0 && ml > 0 ? mg / ml : NaN;
    const concMcg = conc * 1000;
    const draw = mcg > 0 && concMcg > 0 ? mcg / concMcg : NaN;
    return { concMgMl: conc, concMcgMl: concMcg, drawMl: draw, drawUnits: draw * 100 };
  }, [vialMg, waterMl, targetMcg]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "HowTo",
        name: "How to reconstitute a research peptide",
        description:
          "Laboratory procedure for dissolving lyophilized research peptide powder in bacteriostatic water and calculating the resulting concentration.",
        url: `${SITE}/reconstitution-guide`,
        totalTime: "PT10M",
        supply: [
          { "@type": "HowToSupply", name: "Lyophilized research peptide vial" },
          { "@type": "HowToSupply", name: "Bacteriostatic water" },
          { "@type": "HowToSupply", name: "Alcohol prep pads" },
        ],
        tool: [{ "@type": "HowToTool", name: "Sterile U-100 graduated syringe" }],
        step: STEPS.map((s, i) => ({
          "@type": "HowToStep",
          position: i + 1,
          name: s.name,
          text: s.text,
        })),
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQS.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE },
          { "@type": "ListItem", position: 2, name: "Peptide Reconstitution Guide", item: `${SITE}/reconstitution-guide` },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Peptide Reconstitution Calculator & Guide | Amino Fuel Labs"
        description="Free peptide reconstitution calculator and step-by-step guide: mix lyophilized research peptides with bacteriostatic water and convert mg/mL to syringe units."
        canonical="/reconstitution-guide"
        keywords={[
          "peptide reconstitution calculator",
          "how to reconstitute peptides",
          "bacteriostatic water calculator",
          "peptide mixing chart",
          "mg to mcg peptide conversion",
        ]}
        jsonLd={jsonLd}
      />
      <Header />
      <main className="pt-24 pb-20 px-4">
        <div className="max-w-4xl mx-auto space-y-14">
          <header className="text-center space-y-4">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground">
              Peptide Reconstitution Calculator &amp; Mixing Guide
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Work out the exact concentration of a reconstituted research vial, convert milligrams to
              micrograms, and translate the draw volume into U-100 syringe units. For in-vitro laboratory
              research use only.
            </p>
          </header>
          <section aria-labelledby="calculator" className="rounded-2xl border border-border bg-card/50 p-6 md:p-8">
            <h2 id="calculator" className="text-2xl font-semibold mb-6 text-foreground">
              Reconstitution calculator
            </h2>
            <div className="grid gap-5 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="vial-mg">Peptide in vial (mg)</Label>
                <Input id="vial-mg" type="number" inputMode="decimal" min="0" step="0.5" value={vialMg} onChange={(e) => setVialMg(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="water-ml">Bacteriostatic water added (mL)</Label>
                <Input id="water-ml" type="number" inputMode="decimal" min="0" step="0.25" value={waterMl} onChange={(e) => setWaterMl(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="target-mcg">Research aliquot (mcg)</Label>
                <Input id="target-mcg" type="number" inputMode="decimal" min="0" step="50" value={targetMcg} onChange={(e) => setTargetMcg(e.target.value)} />
              </div>
            </div>
            <dl className="mt-8 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-muted/20 p-4">
                <dt className="text-sm text-muted-foreground">Concentration</dt>
                <dd className="text-2xl font-semibold text-foreground">{fmt(concMgMl)} mg/mL</dd>
                <dd className="text-sm text-muted-foreground">{fmt(concMcgMl, 0)} mcg/mL</dd>
              </div>
              <div className="rounded-xl bg-muted/20 p-4">
                <dt className="text-sm text-muted-foreground">Draw volume</dt>
                <dd className="text-2xl font-semibold text-foreground">{fmt(drawMl, 3)} mL</dd>
              </div>
              <div className="rounded-xl bg-muted/20 p-4">
                <dt className="text-sm text-muted-foreground">U-100 syringe units</dt>
                <dd className="text-2xl font-semibold text-foreground">{fmt(drawUnits, 1)}</dd>
              </div>
            </dl>
            <p className="mt-4 text-xs text-muted-foreground">
              Formula: concentration = vial mass ÷ diluent volume. Draw volume = aliquot ÷ concentration.
              100 units on a U-100 syringe equal 1 mL.
            </p>
          </section>
          <section aria-labelledby="steps" className="space-y-6">
            <h2 id="steps" className="text-2xl font-semibold text-foreground">
              How to reconstitute a research peptide, step by step
            </h2>
            <ol className="space-y-4">
              {STEPS.map((s, i) => (
                <li key={s.name} className="rounded-xl border border-border bg-card/40 p-5">
                  <h3 className="font-semibold text-foreground">
                    {i + 1}. {s.name}
                  </h3>
                  <p className="mt-1 text-muted-foreground">{s.text}</p>
                </li>
              ))}
            </ol>
          </section>
          <section aria-labelledby="chart" className="space-y-4">
            <h2 id="chart" className="text-2xl font-semibold text-foreground">
              Peptide mixing chart
            </h2>
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-sm">
                <caption className="sr-only">Concentration produced by common vial size and diluent volume pairings</caption>
                <thead className="bg-muted/30 text-foreground">
                  <tr>
                    <th scope="col" className="px-4 py-3 text-left">Vial size</th>
                    <th scope="col" className="px-4 py-3 text-left">Bacteriostatic water</th>
                    <th scope="col" className="px-4 py-3 text-left">Concentration</th>
                    <th scope="col" className="px-4 py-3 text-left">Per 10 units (0.1 mL)</th>
                  </tr>
                </thead>
                <tbody>
                  {CHART.map((row) => (
                    <tr key={`${row.mg}-${row.ml}`} className="border-t border-border">
                      <td className="px-4 py-3 text-muted-foreground">{row.mg} mg</td>
                      <td className="px-4 py-3 text-muted-foreground">{row.ml} mL</td>
                      <td className="px-4 py-3 text-foreground">{fmt(row.mg / row.ml)} mg/mL</td>
                      <td className="px-4 py-3 text-muted-foreground">{fmt(((row.mg / row.ml) * 1000) / 10, 0)} mcg</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
          <section aria-labelledby="storage-shelf-life" className="space-y-6">
            <h2 id="storage-shelf-life" className="text-2xl font-semibold text-foreground">
              Storage &amp; shelf life
            </h2>
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-foreground">Before mixing: keep the vial dry and sealed</h3>
              <p className="text-muted-foreground">
                Follow the storage conditions and expiry or retest date supplied for the specific
                compound and lot. Lyophilized material and prepared solutions do not have the same
                storage requirements. Protect the unopened vial from moisture and light, and let it
                reach room temperature while still sealed before opening to reduce condensation.
              </p>
            </div>
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-foreground">After mixing: how long does it last in the fridge?</h3>
              <p className="text-muted-foreground">
                There is no single fridge-life figure that applies to every research peptide.
                Stability depends on the compound, solvent, concentration, container and handling.
                Refrigeration at 2–8 °C is appropriate only where the compound’s documentation or
                validated laboratory protocol specifies it; refrigeration alone does not establish
                an expiry date. Use a documented working window rather than assuming a universal
                28-day or 30-day shelf life.
              </p>
              <p className="text-muted-foreground">
                Label each prepared vial with its compound, lot, solvent, concentration and preparation
                date. Protect it from light and avoid repeated freeze–thaw cycles. If a validated
                protocol calls for freezing, prepare suitable single-use aliquots. A clear-looking
                solution is not proof of chemical stability or freedom from contamination.
              </p>
            </div>
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-foreground">Bacteriostatic water is not a shelf-life guarantee</h3>
              <p className="text-muted-foreground">
                Follow the water manufacturer’s label for storage and handling after opening.
                A preservative can limit microbial growth, but it does not prevent peptide degradation
                or establish how long a mixed peptide remains suitable for a laboratory experiment.
                The water’s expiry date is not the prepared peptide’s expiry date.
              </p>
              <p className="text-muted-foreground">
                For more detail, read our{" "}
                <Link to="/blog/peptide-storage-temperature-light" className="text-primary underline underline-offset-4">
                  peptide storage: temperature and light
                </Link>{" "}
                and{" "}
                <Link to="/blog/sterile-water-vs-bacteriostatic-water" className="text-primary underline underline-offset-4">
                  sterile water vs. bacteriostatic water
                </Link>{" "}
                references.
              </p>
            </div>
          </section>
          <section aria-labelledby="retatrutide-water" className="space-y-4">
            <h2 id="retatrutide-water" className="text-2xl font-semibold text-foreground">
              Bac water for a 10mg Retatrutide vial
            </h2>
            <p className="text-muted-foreground">
              There is no universal volume of bacteriostatic water to add to a 10mg Retatrutide vial.
              The required laboratory concentration determines the volume, provided the diluent is
              compatible with the compound and the volume fits the vial. Check the material’s
              documentation and your laboratory protocol first.
            </p>
            <p className="text-muted-foreground">
              As a concentration example only, 10 mg in a final solution volume of 2 mL gives
              5 mg/mL; a final volume of 1 mL gives 10 mg/mL. These figures use the labelled mass,
              not an independently measured peptide content. They are not recommended mixing
              volumes, dosing instructions or evidence of a storage window.
            </p>
            <p className="text-muted-foreground">
              Review the available strengths and lot documentation on the{" "}
              <Link to="/peptides/retatrutide" className="text-primary underline underline-offset-4">
                Retatrutide product page
              </Link>{" "}
              and find{" "}
              <Link to="/#products" className="text-primary underline underline-offset-4">
                bacteriostatic water supplies in our product catalog
              </Link>
              . The reconstitution supply listing includes water options and is sold through the
              catalog rather than a separate product page.
            </p>
          </section>
          <section aria-labelledby="faq" className="space-y-4">
            <h2 id="faq" className="text-2xl font-semibold text-foreground">
              Reconstitution FAQ
            </h2>
            <div className="space-y-4">
              {FAQS.map((f) => (
                <div key={f.q} className="rounded-xl border border-border bg-card/40 p-5">
                  <h3 className="font-semibold text-foreground">{f.q}</h3>
                  <p className="mt-1 text-muted-foreground">{f.a}</p>
                </div>
              ))}
            </div>
          </section>
          <section aria-labelledby="embed" className="space-y-4">
            <h2 id="embed" className="text-2xl font-semibold text-foreground">
              Embed this calculator on your site — free
            </h2>
            <p className="text-muted-foreground">
              Copy the snippet below to put the calculator on your own page. Free to use for any site,
              with one condition: leave the attribution link to Amino Fuel Labs in place.
            </p>
            <textarea
              readOnly
              rows={4}
              aria-label="Calculator embed code"
              onFocus={(e) => e.currentTarget.select()}
              className="w-full rounded-xl border border-border bg-muted/20 p-4 font-mono text-xs text-foreground"
              value={EMBED_CODE}
            />
            <button
              type="button"
              onClick={() => navigator.clipboard?.writeText(EMBED_CODE)}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
            >
              Copy embed code
            </button>
          </section>

          <p className="rounded-xl border border-border bg-muted/20 p-5 text-sm text-muted-foreground">
            All products and calculations on this page are intended strictly for in-vitro laboratory
            research only and are not intended for diagnosis or treatment.
          </p>
        </div>
      </main>
      <Suspense fallback={null}>
        <Footer />
      </Suspense>
    </div>
  );
}