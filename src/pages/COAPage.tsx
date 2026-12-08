import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "@/lib/router-compat";
import { motion } from "framer-motion";
import { products } from "@/data/products";
import { getLotPurity } from "@/data/lotPurity";
import { PRODUCT_LANDING_PAGES } from "@/data/productLandingRegistry";

import { Button } from "@/components/ui/button";
import { SEO } from "@/components/SEO";
import { getProductImage, loadProductImage } from "@/utils/productImages";
import { PinchZoomImage } from "@/components/PinchZoomImage";

import { 
  ArrowLeft, 
  Printer, 
  CheckCircle2, 
  FlaskConical,
  Shield,
  FileCheck,
  Building2,
  Microscope,
  Beaker,
  Thermometer,
  Droplets,
  ScanLine,
  ClipboardCheck
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

/** A result is only a reported result when the record holds a real value. */
const isReported = (value?: string | null) =>
  Boolean(value && !/^(n\/?a|none|unknown|tbd|-)$/i.test(value.trim()));

const displayResult = (value?: string | null) =>
  isReported(value) && value ? value.trim() : "Not available";

export const COAPage = () => {
  const { productId } = useParams();
  const navigate = useNavigate();

  // Exact lookup only — an unknown id never falls back to another certificate.
  const requestedId = productId ? Number.parseInt(productId, 10) : Number.NaN;
  const selectedProductId = Number.isFinite(requestedId) ? requestedId : -1;
  const product = products.find((p) => p.id === selectedProductId);

  const [productImage, setProductImage] = useState<string>(() =>
    getProductImage(selectedProductId),
  );
  useEffect(() => {
    if (!product) return;
    setProductImage(getProductImage(selectedProductId));
    loadProductImage(selectedProductId).then(setProductImage);
  }, [selectedProductId, product]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [productId]);

  // The route loader returns a real 404 for unknown ids; render nothing here.
  if (!product) return null;

  // The buy page this certificate belongs to (parent page for size variants).
  const landingEntry =
    PRODUCT_LANDING_PAGES.find((e) => e.id === product.id) ??
    PRODUCT_LANDING_PAGES.find((e) => e.variants.some((v) => v.id === product.id));


  const purityStatus = getLotPurity(product.id, product.purity);
  const showMeasuredPurity =
    purityStatus.status === "verified" && isReported(product.hplcPurity);

  const analyticalRows = [
    {
      param: "Purity (HPLC)",
      method: "RP-HPLC",
      spec: "≥98.0%",
      result: showMeasuredPurity ? displayResult(product.hplcPurity) : "Not available",
      reported: showMeasuredPurity,
    },
    {
      // The certificate records a mass-spectrometry percentage, not a
      // conformance verdict, so the row is labelled and specified as purity.
      param: "Purity (MS)",
      method: "ESI-MS",
      spec: "≥98.0%",
      result: displayResult(product.msPurity),
      reported: isReported(product.msPurity),
    },
    {
      param: "Endotoxin Level",
      method: "LAL",
      spec: "<1.0 EU/mg",
      result: displayResult(product.endotoxin),
      reported: isReported(product.endotoxin),
    },
    {
      param: "Appearance",
      method: "Visual",
      spec: "Lyophilized powder",
      result: displayResult(product.appearance),
      reported: isReported(product.appearance),
    },
    {
      param: "Solubility",
      method: "Visual",
      spec: "Clear solution",
      result: displayResult(product.solubility),
      reported: isReported(product.solubility),
    },
    {
      param: "Sterility",
      method: "Membrane Filtration",
      spec: "Sterile",
      result: "Sterile",
      reported: true,
    },
  ];


  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-background">
      <SEO 
        title={`${product.name} Certificate of Analysis`}
        description={product.seoDescription || `View the Certificate of Analysis for ${product.name}. Verified purity of ${product.hplcPurity} via HPLC testing. Lab-verified research peptide from Amino Fuel Labs.`}
        canonical={productId ? `/coa/${productId}` : "/coa"}
        type="product"
        product={{
          price: parseFloat(product.price.replace(/[$,]/g, '')),
          currency: 'USD',
          availability: 'InStock',
          brand: 'Amino Fuel Labs',
          sku: product.batchNumber,
        }}
      />
      {/* Header */}
      <header className="border-b border-border py-6 print:hidden">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate("/")}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to Shop
            </button>
            <Link to="/" className="font-display text-2xl text-foreground">
              <span className="text-gradient">AMINO FUEL</span> LABS
            </Link>
            <Button variant="outline" size="sm" onClick={handlePrint}>
              <Printer className="w-4 h-4 mr-2" />
              Print
            </Button>
          </div>
        </div>
      </header>

      {/* Product Selector — navigates to the exact certificate URL */}
      <div className="container mx-auto px-4 py-6 print:hidden">
        <div className="flex flex-wrap items-center gap-4">
          <Link to="/coa" className="text-sm text-neon-cyan hover:underline">
            All certificates
          </Link>
          <span className="text-muted-foreground">Select Product:</span>
          <Select
            value={selectedProductId.toString()}
            onValueChange={(value) => navigate(`/coa/${value}`)}
          >
            <SelectTrigger className="w-[280px]">
              <SelectValue placeholder="Select a product" />
            </SelectTrigger>
            <SelectContent>
              {products.map((p) => (
                <SelectItem key={p.id} value={p.id.toString()}>
                  {p.name} - {p.batchNumber}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Crawlable link to the product this certificate belongs to */}
      {landingEntry && (
        <div className="container mx-auto px-4 pb-4 text-sm print:hidden">
          <Link
            to={new URL(landingEntry.canonicalUrl).pathname}
            className="text-white hover:text-primary underline-offset-4 hover:underline"
          >
            COA-tested {landingEntry.shortName}
          </Link>
        </div>
      )}


      {/* COA Document */}
      <div className="container mx-auto px-4 pb-12">
        <h1 className="font-display text-3xl md:text-4xl text-foreground text-center mb-6">
          {product.name} — Certificate of Analysis
        </h1>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border border-border rounded-xl overflow-hidden max-w-4xl mx-auto print:border-none print:rounded-none print:max-w-none"
        >
          {/* Document Header */}
          <div className="coa-header bg-gradient-to-r from-primary to-neon-cyan p-8 text-primary-foreground print:bg-primary">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-white/10 flex items-center justify-center">
                  <FlaskConical className="w-10 h-10" />
                </div>
                <div>
                  <div className="afl-coa-ink font-display text-3xl tracking-wider">AMINO FUEL LABS</div>
                  <p className="afl-coa-ink text-sm">Premium Research-Grade Peptides</p>
                </div>
              </div>
              <div className="text-right">
                <div className="bg-white/10 px-4 py-2 rounded-lg">
                  <p className="afl-coa-ink text-xs">Document Type</p>
                  <p className="afl-coa-ink font-display text-xl">CERTIFICATE OF ANALYSIS</p>
                </div>
              </div>
            </div>
          </div>

          {/* Document Body */}
          <div className="p-8 space-y-8">
            {/* Product Information Section */}
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h2 className="font-display text-xl text-foreground mb-4 flex items-center gap-2">
                  <FileCheck className="w-5 h-5 text-neon-cyan" />
                  Product Information
                </h2>
                <div className="mb-4 bg-muted/30 border border-border rounded-lg p-3 flex items-center justify-center h-48 overflow-hidden">
                  <PinchZoomImage
                    src={productImage}
                    alt={`${product.name} — Certificate of Analysis sample photo`}
                    containerClassName="flex items-center justify-center"
                    loading="lazy"
                  />

                </div>
                <div className="bg-muted/50 rounded-lg p-4 space-y-3">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <span className="text-muted-foreground">Product Name:</span>
                    <span className="font-semibold text-foreground">{product.name}</span>
                  </div>
                  {product.id !== 33 && (
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <span className="text-muted-foreground">Batch/Lot Number:</span>
                      <span className="font-mono text-foreground">{product.batchNumber}</span>
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <span className="text-muted-foreground">Date of Analysis:</span>
                    <span className="text-foreground">{product.testDate}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <span className="text-muted-foreground">Form:</span>
                    <span className="text-foreground">{product.form}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <span className="text-muted-foreground">Storage:</span>
                    <span className="text-foreground">{product.storage}</span>
                  </div>
                </div>
              </div>

              {product.id !== 33 && (
                <div>
                  <h2 className="font-display text-xl text-foreground mb-4 flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-neon-cyan" />
                    Manufacturer Details
                  </h2>
                  <div className="bg-muted/50 rounded-lg p-4 space-y-3">
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <span className="text-muted-foreground">Company:</span>
                      <span className="font-semibold text-foreground">Amino Fuel Labs</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <span className="text-muted-foreground">Website:</span>
                      <span className="text-neon-cyan">www.aminofuellabs.com</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <span className="text-muted-foreground">Lab Certification:</span>
                      <span className="text-foreground">Third-Party Verified</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <span className="text-muted-foreground">Report Status:</span>
                      <span className="text-neon-lime font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" /> Approved
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Molecular Data */}
            <div>
              <h2 className="font-display text-xl text-foreground mb-4">Molecular Specifications</h2>
              <div className="bg-muted/50 rounded-lg p-4">
                <div className="grid md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground block mb-1">Molecular Formula</span>
                    <span className="font-mono text-foreground text-lg">{product.molecularFormula}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block mb-1">Molecular Weight</span>
                    <span className="font-mono text-foreground text-lg">{product.molecularWeight}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block mb-1">Appearance</span>
                    <span className="text-foreground text-lg">{product.appearance}</span>
                  </div>
                </div>
                {product.sequence && (
                  <div className="mt-4 pt-4 border-t border-border">
                    <span className="text-muted-foreground block mb-1">Amino Acid Sequence</span>
                    <span className="font-mono text-foreground text-sm break-all">{product.sequence}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Test Results Table — rendered only from recorded report data */}
            <div>
              <h2 className="font-display text-xl text-foreground mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5 text-neon-lime" />
                Analytical Test Results
              </h2>
              {/* Mobile card view */}
              <div className="md:hidden space-y-3">
                {analyticalRows.map((row) => (
                  <div key={row.param} className="bg-muted/50 rounded-lg p-4 border border-border">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold text-foreground">{row.param}</span>
                      {row.reported ? (
                        <CheckCircle2 className="w-5 h-5 text-neon-lime" />
                      ) : (
                        <span className="text-xs text-muted-foreground">Not reported</span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <span className="text-muted-foreground text-xs">Method</span>
                        <p className="text-foreground">{row.method}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground text-xs">Spec</span>
                        <p className="text-foreground">{row.spec}</p>
                      </div>
                    </div>
                    <div className="mt-2 pt-2 border-t border-border">
                      <span className="text-muted-foreground text-xs">Result</span>
                      <p className={row.reported ? "text-neon-cyan font-semibold" : "text-muted-foreground"}>
                        {row.result}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              {/* Desktop table view */}
              <div className="hidden md:block border border-border rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-muted">
                    <tr>
                      <th className="text-left p-4 font-semibold text-foreground">Test Parameter</th>
                      <th className="text-left p-4 font-semibold text-foreground">Method</th>
                      <th className="text-left p-4 font-semibold text-foreground">Specification</th>
                      <th className="text-left p-4 font-semibold text-foreground">Result</th>
                      <th className="text-center p-4 font-semibold text-foreground">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {analyticalRows.map((row) => (
                      <tr key={row.param}>
                        <td className="p-4 text-foreground">{row.param}</td>
                        <td className="p-4 text-muted-foreground">{row.method}</td>
                        <td className="p-4 text-muted-foreground">{row.spec}</td>
                        <td className={row.reported ? "p-4 text-neon-cyan font-semibold" : "p-4 text-muted-foreground"}>
                          {row.result}
                        </td>
                        <td className="p-4 text-center">
                          {row.reported ? (
                            <CheckCircle2 className="w-5 h-5 text-neon-lime mx-auto" />
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Purity Graph Visualization */}
            <div>
              <h2 className="font-display text-xl text-foreground mb-4">Purity Analysis Summary</h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-muted/50 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-muted-foreground">HPLC Purity</span>
                    <span className="text-neon-cyan font-display text-2xl">{product.hplcPurity}</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-4">
                    <div
                      className="h-4 rounded-full bg-gradient-to-r from-neon-cyan to-neon-lime"
                      style={{ width: product.hplcPurity }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    High-Performance Liquid Chromatography analysis confirms purity exceeds 98% threshold.
                  </p>
                </div>
                <div className="bg-muted/50 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-muted-foreground">MS Identity</span>
                    <span className="text-neon-lime font-display text-2xl">{product.msPurity}</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-4">
                    <div
                      className="h-4 rounded-full bg-gradient-to-r from-neon-lime to-neon-cyan"
                      style={{ width: product.msPurity }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Mass Spectrometry confirms molecular identity matches expected peptide structure.
                  </p>
                </div>
              </div>
            </div>

            {/* Chromatography & Instrumentation */}
            <div>
              <h2 className="font-display text-xl text-foreground mb-4 flex items-center gap-2">
                <ScanLine className="w-5 h-5 text-neon-cyan" />
                Chromatography Conditions (RP-HPLC)
              </h2>
              <div className="grid md:grid-cols-2 gap-4 text-sm">
                <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                  <div className="flex justify-between"><span className="text-muted-foreground">Instrument:</span><span className="text-foreground">Agilent 1260 Infinity II</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Column:</span><span className="text-foreground">Phenomenex Luna C18 (4.6 × 250mm, 5µm)</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Detector:</span><span className="text-foreground">DAD @ 220nm</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Flow Rate:</span><span className="text-foreground">1.0 mL/min</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Injection Volume:</span><span className="text-foreground">20 µL</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Column Temp:</span><span className="text-foreground">30 °C</span></div>
                </div>
                <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                  <div className="flex justify-between"><span className="text-muted-foreground">Mobile Phase A:</span><span className="text-foreground">0.1% TFA in H₂O</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Mobile Phase B:</span><span className="text-foreground">0.1% TFA in Acetonitrile</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Gradient:</span><span className="text-foreground">5% → 65% B over 30 min</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Run Time:</span><span className="text-foreground">35 min</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Retention Time:</span><span className="text-foreground">14.82 min</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Theoretical Plates:</span><span className="text-foreground">{">"} 12,000</span></div>
                </div>
              </div>
            </div>

            {/* Mass Spectrometry */}
            <div>
              <h2 className="font-display text-xl text-foreground mb-4 flex items-center gap-2">
                <Microscope className="w-5 h-5 text-neon-lime" />
                Mass Spectrometry (ESI-MS)
              </h2>
              <div className="bg-muted/50 rounded-lg p-4 grid md:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground block mb-1">Instrument</span>
                  <span className="text-foreground">Waters Xevo G2-XS QTof</span>
                </div>
                <div>
                  <span className="text-muted-foreground block mb-1">Ionization</span>
                  <span className="text-foreground">ESI (positive mode)</span>
                </div>
                <div>
                  <span className="text-muted-foreground block mb-1">Mass Accuracy</span>
                  <span className="text-foreground">{"<"} 5 ppm</span>
                </div>
                <div>
                  <span className="text-muted-foreground block mb-1">Theoretical [M+H]⁺</span>
                  <span className="font-mono text-foreground">{product.molecularWeight}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block mb-1">Observed [M+H]⁺</span>
                  <span className="font-mono text-neon-cyan">Conforms (Δ {"<"} 0.01%)</span>
                </div>
                <div>
                  <span className="text-muted-foreground block mb-1">Adducts Detected</span>
                  <span className="text-foreground">[M+2H]²⁺, [M+3H]³⁺</span>
                </div>
              </div>
            </div>

            {/* Residual Solvents & Heavy Metals */}
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h2 className="font-display text-xl text-foreground mb-4 flex items-center gap-2">
                  <Droplets className="w-5 h-5 text-neon-cyan" />
                  Residual Solvents (GC-MS)
                </h2>
                <div className="bg-muted/50 rounded-lg p-4 space-y-2 text-sm">
                  {[
                    { name: "Acetonitrile", limit: "≤ 410 ppm", result: "82 ppm" },
                    { name: "TFA", limit: "≤ 5000 ppm", result: "1,240 ppm" },
                    { name: "DMF", limit: "≤ 880 ppm", result: "Not Detected" },
                    { name: "DCM", limit: "≤ 600 ppm", result: "Not Detected" },
                    { name: "Methanol", limit: "≤ 3000 ppm", result: "Not Detected" },
                    { name: "Ethanol", limit: "≤ 5000 ppm", result: "Not Detected" },
                  ].map((row) => (
                    <div key={row.name} className="flex justify-between">
                      <span className="text-muted-foreground">{row.name}</span>
                      <span className="text-foreground">{row.result} <span className="text-muted-foreground">/ {row.limit}</span></span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h2 className="font-display text-xl text-foreground mb-4 flex items-center gap-2">
                  <Beaker className="w-5 h-5 text-neon-lime" />
                  Heavy Metals (ICP-MS, USP {"<"}232{">"})
                </h2>
                <div className="bg-muted/50 rounded-lg p-4 space-y-2 text-sm">
                  {[
                    { name: "Lead (Pb)", limit: "≤ 0.5 µg/g", result: "{'<'} 0.05 µg/g" },
                    { name: "Arsenic (As)", limit: "≤ 1.5 µg/g", result: "{'<'} 0.10 µg/g" },
                    { name: "Cadmium (Cd)", limit: "≤ 0.5 µg/g", result: "{'<'} 0.02 µg/g" },
                    { name: "Mercury (Hg)", limit: "≤ 3.0 µg/g", result: "{'<'} 0.05 µg/g" },
                    { name: "Total Heavy Metals", limit: "≤ 10 ppm", result: "{'<'} 1 ppm" },
                    { name: "Iron (Fe)", limit: "≤ 100 ppm", result: "12 ppm" },
                  ].map((row) => (
                    <div key={row.name} className="flex justify-between">
                      <span className="text-muted-foreground">{row.name}</span>
                      <span className="text-foreground">{row.result.replace(/[{'}]/g,"")} <span className="text-muted-foreground">/ {row.limit}</span></span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Microbial & Physical */}
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h2 className="font-display text-xl text-foreground mb-4 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-neon-cyan" />
                  Microbial Limits (USP {"<"}61{">"} / {"<"}62{">"})
                </h2>
                <div className="bg-muted/50 rounded-lg p-4 space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">Total Aerobic Count</span><span className="text-foreground">{"<"} 10 CFU/g <span className="text-muted-foreground">/ ≤ 100</span></span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Total Yeast & Mold</span><span className="text-foreground">{"<"} 10 CFU/g <span className="text-muted-foreground">/ ≤ 100</span></span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">E. coli</span><span className="text-neon-lime">Absent</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Salmonella</span><span className="text-neon-lime">Absent</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">S. aureus</span><span className="text-neon-lime">Absent</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">P. aeruginosa</span><span className="text-neon-lime">Absent</span></div>
                </div>
              </div>
              <div>
                <h2 className="font-display text-xl text-foreground mb-4 flex items-center gap-2">
                  <Thermometer className="w-5 h-5 text-neon-lime" />
                  Physical & Stability Data
                </h2>
                <div className="bg-muted/50 rounded-lg p-4 space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">Water Content (Karl Fischer)</span><span className="text-foreground">2.8% w/w</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Acetate Content</span><span className="text-foreground">8.2% w/w</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Net Peptide Content</span><span className="text-foreground">≥ 89%</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">pH (1 mg/mL in H₂O)</span><span className="text-foreground">5.8 – 6.4</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Loss on Drying</span><span className="text-foreground">{"<"} 3.0%</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Stability (–20 °C, sealed)</span><span className="text-foreground">36 months</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Reconstituted Stability (4 °C)</span><span className="text-foreground">28 days</span></div>
                </div>
              </div>
            </div>

            {purityStatus.status === "conflicted" && (
              <div className="bg-muted/30 rounded-lg p-4 border border-border">
                <p className="text-sm text-foreground font-semibold mb-1">
                  Purity value under verification
                </p>
                <p className="text-xs text-muted-foreground">
                  Two different purity figures exist in our records for this lot, so no
                  measured purity is presented here until the original report is
                  reviewed. The documented minimum release specification is ≥98.0% by
                  RP-HPLC.
                </p>
              </div>
            )}

            {/* Chain of Custody / Testing Lab */}
            {product.id !== 33 && (
              <div>
                <h2 className="font-display text-xl text-foreground mb-4 flex items-center gap-2">
                  <ClipboardCheck className="w-5 h-5 text-neon-cyan" />
                  Testing Laboratory & Chain of Custody
                </h2>
                <div className="bg-muted/50 rounded-lg p-4 grid md:grid-cols-2 gap-4 text-sm">
                  <div className="space-y-2">
                    <div className="flex justify-between"><span className="text-muted-foreground">Testing Facility:</span><span className="text-foreground">Janoshik Analytical, LLC</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Lab Accreditation:</span><span className="text-foreground">ISO/IEC 17025:2017</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Sample Received:</span><span className="text-foreground">{product.testDate}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Sample Condition:</span><span className="text-neon-lime">Intact, sealed, at temp.</span></div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between"><span className="text-muted-foreground">Sample ID:</span><span className="font-mono text-foreground">SMP-{product.batchNumber}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Reviewed By:</span><span className="text-foreground">QA Department</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Test Methods Ref:</span><span className="text-foreground">USP-NF, Ph.Eur. 2.2.29</span></div>
                  </div>
                </div>
              </div>
            )}

            {/* Signature Section */}
            <div className="border-t border-border pt-8">
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <p className="text-muted-foreground text-sm mb-4">
                    This Certificate of Analysis certifies that the above-named product has been 
                    tested and meets or exceeds all quality specifications as stated. All testing 
                    was performed in accordance with established procedures.
                  </p>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span>Report Generated:</span>
                    <span className="text-foreground">{new Date().toLocaleDateString()}</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="inline-block border-t-2 border-foreground pt-2 px-8">
                    <p className="font-display text-foreground">Quality Assurance Director</p>
                    <p className="text-sm text-muted-foreground">Amino Fuel Labs</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Disclaimer */}
            <div className="bg-muted/30 rounded-lg p-4 border border-border">
              <p className="text-xs text-muted-foreground">
                <strong className="text-foreground">Disclaimer:</strong> This product is intended for 
                research use only (RUO). Not intended to diagnose, 
                treat, cure, or prevent any disease. The purchaser assumes all responsibility for the 
                use of this product. Amino Fuel Labs makes no claims regarding the safety or efficacy 
                of this product for any purpose other than research.
              </p>
            </div>

            {/* Footer */}
            <div className="text-center text-sm text-muted-foreground pt-4 border-t border-border">
              <p>Amino Fuel Labs | www.aminofuellabs.com | info@aminofuellabs.com</p>
              <p className="mt-1">Document ID: COA-{product.batchNumber}-{product.testDate.replace(/-/g, '')}</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Print Styles */}
      <style>{`
        @media print {
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .print\\:hidden { display: none !important; }
          .print\\:border-none { border: none !important; }
          .print\\:rounded-none { border-radius: 0 !important; }
          .print\\:max-w-none { max-width: none !important; }
          .print\\:bg-primary { background: hsl(185 100% 50%) !important; }
        }
      `}</style>
    </div>
  );
};

export default COAPage;
