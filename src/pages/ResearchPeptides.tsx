import { lazy, Suspense, useState, useEffect } from "react";
import { flushSync } from "react-dom";
import { Link, useLocation, useNavigate } from "@/lib/router-compat";
import { SearchLandingPromotions } from "@/components/SearchLandingPromotions";
import { PeptidePageSEO } from "@/components/seo/PeptidePageSEO";
import { PillarContent } from "@/components/seo/PillarContent";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/contexts/CartContext";
import { productsMinimal as allProductsMinimal, ProductMinimal } from "@/data/productsMinimal";
import { HIDDEN_PRODUCT_IDS } from "@/data/hiddenProducts";
import { getProductPagePath } from "@/utils/productPageSlug";

// Hidden products never appear in any browsing surface
const productsMinimal = allProductsMinimal.filter(p => !HIDDEN_PRODUCT_IDS.has(p.id));
import { VariantChips, PRODUCT_VARIANTS, VARIANT_CHILD_IDS } from "@/components/VariantChips";
import { 
  FlaskConical, 
  ShieldCheck, 
  Truck, 
  Award,
  ArrowRight,
  Beaker,
  Microscope,
  TestTube,
  ShoppingCart,
  Star,
  Brain,
  Heart,
  Zap,
  Dumbbell,
  Moon,
  Shield,
  Sparkles
} from "lucide-react";

const Footer = lazy(() => import("@/components/Footer").then(m => ({ default: m.Footer })));

// SEO-optimized product categories with buy keywords
const PRODUCT_CATEGORIES = [
  {
    name: "Weight Loss & Metabolic",
    icon: Zap,
    color: "text-emerald-400",
    borderColor: "border-emerald-500/30",
    keywords: "buy Retatrutide online, buy Tirzepatide, buy AOD-9604, buy 5-Amino-1MQ",
    productIds: [12, 13, 15, 7, 14, 34],
  },
  {
    name: "Healing & Recovery",
    icon: Heart,
    color: "text-cyan-400",
    borderColor: "border-cyan-500/30",
    keywords: "buy BPC-157, buy TB-500, buy GHK-Cu, buy ARA-290",
    productIds: [1, 2, 10, 31],
  },
  {
    name: "Growth Hormone",
    icon: Dumbbell,
    color: "text-purple-400",
    borderColor: "border-purple-500/30",
    keywords: "buy CJC-1295/Ipamorelin, buy Tesamorelin, buy HGH",
    productIds: [17, 32, 33],
  },
  {
    name: "Longevity & Mitochondrial",
    icon: Sparkles,
    color: "text-amber-400",
    borderColor: "border-amber-500/30",
    keywords: "buy NAD+, buy MOTS-c, buy Epithalon, buy SS-31, buy Vilon, buy FOXO4-DRI",
    productIds: [22, 11, 37, 20, 27, 9, 45, 47],
  },
  {
    name: "Immune & Anti-Inflammatory",
    icon: Shield,
    color: "text-rose-400",
    borderColor: "border-rose-500/30",
    keywords: "buy LL-37, buy Thymosin Alpha-1, buy Thymalin, buy KPV",
    productIds: [25, 26, 24, 21],
  },
  {
    name: "Cognitive & Neuropeptides",
    icon: Brain,
    color: "text-indigo-400",
    borderColor: "border-indigo-500/30",
    keywords: "buy Selank, buy Semax, buy VIP, buy DSIP, buy Dihexa",
    productIds: [18, 19, 23, 100, 42],
  },
  {
    name: "Hormonal & Reproductive",
    icon: TestTube,
    color: "text-teal-400",
    borderColor: "border-teal-500/30",
    keywords: "buy HCG, buy HMG, buy Kisspeptin, buy Testagen",
    productIds: [35, 36, 40, 41],
  },
  {
    name: "Cellular & Specialized Research",
    icon: Microscope,
    color: "text-fuchsia-400",
    borderColor: "border-fuchsia-500/30",
    keywords: "buy PNC-27, cellular research peptides",
    productIds: [43],
  },
  {
    name: "Tanning & Sexual Health",
    icon: Moon,
    color: "text-orange-400",
    borderColor: "border-orange-500/30",
    keywords: "buy Melanotan, buy PT-141",
    productIds: [28, 29, 4],
  },
  {
    name: "Research Supplies",
    icon: Beaker,
    color: "text-sky-400",
    borderColor: "border-sky-500/30",
    keywords: "buy BAC water, buy peptide starter kit, buy reconstitution water",
    productIds: [999],
  },
];

const SUPPLIES_CATEGORY = "Research Supplies";

const TRUST_FEATURES = [
  { icon: ShieldCheck, title: "HPLC Purity Reported", description: "Lot-specific purity on every COA" },
  { icon: Award, title: "COA with Every Order", description: "Third-party lab verification included" },
  { icon: Truck, title: "U.S. Fulfillment", description: "Shipping options shown at checkout" },
  { icon: FlaskConical, title: "Research Use Only", description: "Laboratory research use only" },
];

// Derive the rendered catalog from the live catalog data so any product added
// to the catalog always appears in exactly one listing row.
const parentProducts = productsMinimal.filter(p => !VARIANT_CHILD_IDS.has(p.id));
const productMap = new Map(parentProducts.map(p => [p.id, p]));

const CATALOG_SECTIONS = (() => {
  const used = new Set<number>();
  const sections = PRODUCT_CATEGORIES.map(category => {
    const items = category.productIds
      .map(id => productMap.get(id))
      .filter((p): p is ProductMinimal => !!p && !used.has(p.id));
    items.forEach(p => used.add(p.id));
    return { ...category, items };
  }).filter(section => section.items.length > 0);

  const remaining = parentProducts.filter(p => !used.has(p.id));
  if (remaining.length > 0) {
    sections.push({
      name: "Additional Research Compounds",
      icon: Microscope,
      color: "text-lime-400",
      borderColor: "border-lime-500/30",
      keywords: remaining.map(p => `buy ${p.name}`).join(", "),
      productIds: remaining.map(p => p.id),
      items: remaining,
    });
  }
  return sections;
})();

const RENDERED_ROWS = CATALOG_SECTIONS.flatMap(s => s.items);
const SUPPLY_ROW_COUNT = CATALOG_SECTIONS
  .filter(s => s.name === SUPPLIES_CATEGORY)
  .reduce((n, s) => n + s.items.length, 0);
const COMPOUND_COUNT = RENDERED_ROWS.length - SUPPLY_ROW_COUNT;

// Category page — no Product JSON-LD emitted here. Product structured
// data lives only on individual product detail pages.

function ProductRow({ product }: { product: ProductMinimal }) {
  const { addItem } = useCart();
  const navigate = useNavigate();
  const variantConfig = PRODUCT_VARIANTS[product.id];
  const [variant, setVariant] = useState<string>(() => variantConfig?.values[0] ?? "");
  const displayPrice = variantConfig ? variantConfig.resolve(variant).price : product.price;
  const outOfStock = product.inStock === false;
  const productPath = getProductPagePath(product.id);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    const resolved = variantConfig
      ? variantConfig.resolve(variant)
      : { id: product.id, name: product.name, price: product.price };
    flushSync(() => {
      addItem({
        id: resolved.id,
        name: resolved.name,
        category: product.category,
        price: resolved.price,
        purity: product.purity,
        rating: product.rating,
        color: product.color,
        description: "",
        molecularFormula: "",
        molecularWeight: "",
        form: "",
        storage: "",
        researchFocus: [],
      });
    });
    navigate("/cart");
  };

  return (
    <div className="group flex items-center justify-between gap-3 p-3 rounded-lg border border-border/50 hover:border-primary/40 hover:bg-muted/30 transition-all flex-wrap sm:flex-nowrap">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <h3 className="font-semibold text-foreground text-sm md:text-base">
            {productPath ? (
              <Link to={productPath} className="hover:text-primary transition-colors">
                {product.displayName || product.name}
              </Link>
            ) : (
              product.displayName || product.name
            )}
          </h3>
          <Badge variant="secondary" className="text-[10px] shrink-0">
            {product.purity} Pure
          </Badge>
          {outOfStock && (
            <Badge variant="destructive" className="text-[10px] shrink-0">
              Out of Stock
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-3 mt-1">
          <span className="text-xs text-muted-foreground">{product.peptideCategory || product.category}</span>
          <div className="flex items-center gap-0.5">
            <Star className="w-3 h-3 fill-primary text-primary" />
            <span className="text-xs text-muted-foreground">{product.rating}</span>
          </div>
        </div>
        {variantConfig && (
          <div className="mt-2 max-w-[220px]">
            <VariantChips
              value={variant}
              onChange={setVariant}
              options={variantConfig.options}
              disabled={outOfStock}
            />
          </div>
        )}
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <span className="font-display text-lg font-bold text-foreground">{displayPrice}</span>
        <Button
          size="sm"
          variant={outOfStock ? "secondary" : "default"}
          disabled={outOfStock}
          className="h-8 text-xs gap-1"
          onClick={handleAddToCart}
        >
          {outOfStock ? "Out of Stock" : (<><ShoppingCart className="w-3 h-3" />Add</>)}
        </Button>
      </div>
    </div>
  );
}

export default function ResearchPeptides() {
  const location = useLocation();
  // /shop and /shop-by-peptide render identical content — consolidate all
  // signals on the single canonical /research-peptides URL.
  const canonicalPath = "/research-peptides-for-sale";

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, []);
  return (
    <div className="min-h-screen bg-background">
      <PeptidePageSEO
        name="Buy Research Peptides Online"
        title="Buy Research Peptides Online | 40+ COA-Tested Peptides"
        description="Shop 40+ research peptides in stock: Retatrutide $105, BPC-157 $60, TB-500 $65, GHK-Cu $55 & more. 99%+ HPLC purity, COA per lot, same-day US shipping."
        keywords={[
          "buy research peptides online",
          "buy Retatrutide online",
          "buy BPC-157",
          "buy TB-500",
          "buy GHK-Cu",
          "buy AOD-9604",
          "buy Tirzepatide",
          "buy NAD+",
          "buy 5-Amino-1MQ",
          "buy Selank",
          "buy Semax",
          "buy MOTS-c",
          "buy Epithalon",
          "buy SS-31",
          "buy Melanotan",
          "buy PT-141",
          "buy Tesamorelin",
          "buy CJC-1295 Ipamorelin",
          "buy LL-37",
          "buy KPV",
          "buy HCG",
          "buy DSIP",
          "buy ARA-290",
          "buy AICAR",
          "buy Thymalin",
          "buy VIP peptide",
          "buy Thymosin Alpha-1",
          "buy SLU-PP-332",
          "buy trizeptide",
          "buy peptide starter kit",
          "lab tested peptides",
          "research peptides",
          "research peptides for sale",
          "peptide supplier USA",
          "high purity peptides",
          "buy peptides online",
          "peptide shop",
          "99% purity peptides",
          "COA verified peptides",
        ]}
        canonicalPath={canonicalPath}
        ogTitle="Buy Research Peptides Online | Lab-Tested Peptides with COAs | Amino Fuel Labs"
        ogDescription="Shop 35+ lab-tested research peptides with 99%+ purity. BPC-157, Retatrutide, TB-500, GHK-Cu, NAD+, Tirzepatide & more. COA included. Fast USA shipping."
        productImage="https://www.aminofuellabs.com/og-image.png"
        productPrice="55.00"
        productSku="AFL-RESEARCH-PEPTIDES"
      />

      <SearchLandingPromotions showWelcomePromo={false}>
        {(announcementVisible) => (
      <main className={announcementVisible ? "pt-9" : undefined}>
        {/* Hero Section */}
        <section className="relative py-16 md:py-28 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-background to-background md:hidden" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-500/10 via-transparent to-transparent md:hidden" />
          <div className="absolute inset-0 hidden md:block bg-background" />
          
          <div className="container relative z-10 px-4 mx-auto">
            <div className="max-w-4xl mx-auto text-center">
              <Badge variant="outline" className="mb-4 border-primary/30 text-primary">
                Lot-Matched COAs · {COMPOUND_COUNT} Research Compounds · Free Shipping Over $300
              </Badge>
              
              <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold mb-4 text-foreground">
                Research Peptides for Sale with Lot-Specific COAs
              </h1>
              
              <p className="text-lg md:text-xl text-muted-foreground mb-6 max-w-2xl mx-auto">
This catalog lists research compounds supplied strictly for qualified laboratory use. Each listed item shows its available strengths, current price, stock state, and a Certificate of Analysis matched to the lot you receive, reporting reversed-phase HPLC purity and mass-spectrometry identity. Orders are fulfilled in the United States, with shipping options and costs shown at checkout before you confirm.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button size="lg" asChild className="gap-2">
                  <a href="#all-products">
                    Browse All {COMPOUND_COUNT} Compounds
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link to="/coa">View Lab Reports</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Trust Features */}
        <section className="py-12 border-y border-border/50 bg-muted/30">
          <div className="container px-4 mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
              {TRUST_FEATURES.map((feature) => (
                <div key={feature.title} className="text-center">
                  <feature.icon className="w-7 h-7 mx-auto mb-2 text-primary" />
                  <h2 className="font-semibold text-sm mb-1">{feature.title}</h2>
                  <p className="text-xs text-muted-foreground">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Full Product Catalog */}
        <section id="all-products" className="py-16 md:py-20">
          <div className="container px-4 mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-2xl md:text-4xl font-bold mb-3">
                Complete Peptide Catalog
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto text-sm md:text-base">
                All {COMPOUND_COUNT} research compounds organized by category, plus {SUPPLY_ROW_COUNT} research supplies listing. Every compound is lab-tested with HPLC and Mass Spectrometry verification.
              </p>
            </div>
            
            <div className="space-y-8 max-w-4xl lg:max-w-6xl xl:max-w-7xl mx-auto">
              {CATALOG_SECTIONS.map((category) => {
                const categoryProducts = category.items;

                return (
                  <Card key={category.name} className={`border ${category.borderColor} overflow-hidden`}>
                    <div className="p-4 md:p-6 border-b border-border/50 bg-muted/20">
                      <div className="flex items-center gap-3">
                        <category.icon className={`w-6 h-6 ${category.color}`} />
                        <div>
                          <h3 className="text-lg md:text-xl font-bold">{category.name}</h3>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {categoryProducts.length}{" "}
                            {category.name === SUPPLIES_CATEGORY
                              ? `supplies listing${categoryProducts.length > 1 ? "s" : ""}`
                              : `compound${categoryProducts.length > 1 ? "s" : ""}`}{" "}
                            · {category.keywords}
                          </p>
                        </div>
                      </div>
                    </div>
                    <CardContent className="p-3 md:p-4 space-y-2 xl:space-y-0 xl:grid xl:grid-cols-2 xl:gap-3">
                      {categoryProducts.map(product => (
                        <ProductRow key={product.id} product={product} />
                      ))}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* SEO Content Section */}
        <section className="py-16 bg-muted/20 border-t border-border/50">
          <div className="container px-4 mx-auto max-w-4xl">
            <h2 className="text-2xl md:text-3xl font-bold mb-6 text-center">
              Why Buy Peptides from Amino Fuel Labs?
            </h2>
            <div className="grid md:grid-cols-2 gap-6 text-sm text-muted-foreground">
              <div>
                <h3 className="font-semibold text-foreground mb-2">Laboratory-Verified Purity</h3>
                <p>
                  Purity is measured by reversed-phase HPLC and identity is confirmed by mass spectrometry, with both results reported on the Certificate of Analysis for the lot supplied. Purity is a lot-specific value, so always read the figure on the certificate that matches the lot printed on your vial.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-2">Comprehensive Research Catalog</h3>
                <p>
                  The catalog spans metabolic, recovery, growth-hormone, longevity, immune, cognitive and melanocortin research categories. Every listing links to its own product page and to the Certificate of Analysis for the lot supplied, so documentation can be checked before an order is placed.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-2">Transparent Pricing</h3>
                <p>
                  Prices shown on each listing are the current catalog prices, including per-strength pricing where a compound is offered in multiple vial sizes. Any active discount code and the calculated shipping cost are applied in the cart before checkout.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-2">Fast, Discreet USA Shipping</h3>
                <p>
                  Orders are fulfilled in the United States and shipped in discreet packaging with tracking. Available shipping methods, costs, and the current dispatch schedule are shown at checkout before an order is confirmed.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-2">Wholesale &amp; Bulk Peptides</h3>
                <p>
                  Researchers ordering at scale can request wholesale peptides and bulk peptides pricing through the{" "}
                  <Link to="/wholesale" className="text-primary hover:underline">wholesale program</Link>, with the same
                  lot-matched certificates supplied on every vial.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-2">Where to Buy Peptides Online</h3>
                <p>
                  For researchers comparing peptide websites, the essentials are the same: verified peptides with published
                  purity, a certificate for the exact lot supplied, and a supplier that answers questions. Every listing here
                  shows its high purity peptides documentation up front, which is how to get peptides for laboratory research
                  without requesting paperwork after the fact.
                </p>
              </div>
            </div>
          </div>
        </section>

        <PillarContent />

        {/* CTA */}
        <section className="py-16 bg-gradient-to-b from-muted/50 to-background">
          <div className="container px-4 mx-auto text-center">
            <h2 className="text-2xl md:text-3xl font-bold mb-3">Ready to Start Your Research?</h2>
            <p className="text-muted-foreground mb-6 max-w-xl mx-auto text-sm">
              Browse our complete catalog of premium research peptides with verified purity and fast shipping.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button size="lg" asChild>
                <Link to="/#products">Shop on Homepage</Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/blog">Research Articles</Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/faq">FAQ</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Research Use Disclaimer */}
        <section className="py-10 border-t border-border/50 bg-muted/10">
          <div className="container px-4 mx-auto max-w-4xl text-center">
            <p className="text-sm text-muted-foreground leading-relaxed">
              <strong className="text-foreground">Research Use Only.</strong> All products and information on this page are intended for research only. Not intended to treat, cure, diagnose, heal, or prevent any disease.
            </p>
          </div>
        </section>
      </main>
        )}
      </SearchLandingPromotions>
      
      <Suspense fallback={null}>
        <Footer />
      </Suspense>
    </div>
  );
}
