import { useMemo, useState } from "react";

const SITE = "https://www.aminofuellabs.com";

function fmt(n: number, digits = 2) {
  if (!isFinite(n)) return "—";
  return Number(n.toFixed(digits)).toLocaleString();
}

/**
 * Standalone, embeddable version of the reconstitution calculator.
 * Rendered without header/footer so third-party sites can iframe it.
 * Attribution link back to the full guide is required and always visible.
 */
export default function EmbedReconstitutionCalculator() {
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

  const field = "w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground";

  return (
    <div className="bg-background p-4">
      <h1 className="text-lg font-semibold text-foreground mb-4">
        Peptide Reconstitution Calculator
      </h1>

      <div className="grid gap-3 sm:grid-cols-3">
        <label className="space-y-1 text-sm text-muted-foreground">
          <span>Peptide in vial (mg)</span>
          <input className={field} type="number" inputMode="decimal" min="0" step="0.5" value={vialMg} onChange={(e) => setVialMg(e.target.value)} />
        </label>
        <label className="space-y-1 text-sm text-muted-foreground">
          <span>Bacteriostatic water (mL)</span>
          <input className={field} type="number" inputMode="decimal" min="0" step="0.25" value={waterMl} onChange={(e) => setWaterMl(e.target.value)} />
        </label>
        <label className="space-y-1 text-sm text-muted-foreground">
          <span>Research aliquot (mcg)</span>
          <input className={field} type="number" inputMode="decimal" min="0" step="50" value={targetMcg} onChange={(e) => setTargetMcg(e.target.value)} />
        </label>
      </div>

      <dl className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-muted/20 p-3">
          <dt className="text-xs text-muted-foreground">Concentration</dt>
          <dd className="text-xl font-semibold text-foreground">{fmt(concMgMl)} mg/mL</dd>
          <dd className="text-xs text-muted-foreground">{fmt(concMcgMl, 0)} mcg/mL</dd>
        </div>
        <div className="rounded-xl bg-muted/20 p-3">
          <dt className="text-xs text-muted-foreground">Draw volume</dt>
          <dd className="text-xl font-semibold text-foreground">{fmt(drawMl, 3)} mL</dd>
        </div>
        <div className="rounded-xl bg-muted/20 p-3">
          <dt className="text-xs text-muted-foreground">U-100 syringe units</dt>
          <dd className="text-xl font-semibold text-foreground">{fmt(drawUnits, 1)}</dd>
        </div>
      </dl>

      <p className="mt-4 text-xs text-muted-foreground">
        For in-vitro laboratory research use only. Calculator by{" "}
        <a
          href={`${SITE}/reconstitution-guide`}
          target="_blank"
          rel="noopener"
          className="text-primary underline"
        >
          Amino Fuel Labs
        </a>
        .
      </p>
    </div>
  );
}
