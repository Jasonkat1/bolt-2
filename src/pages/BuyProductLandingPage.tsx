import { useEffect, useMemo, useRef, useState, lazy, Suspense } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "@/lib/router-compat";
import { Helmet } from "@/lib/helmet-compat";
import { ProductSEO } from "@/components/seo";
import InternalLinkHub from "@/components/seo/InternalLinkHub";
import { getProductReviewStats } from "@/data/productReviewStats";
import { getProductReviewSnapshots } from "@/data/productReviewSnapshots";
import ProductValueAndCoa from "@/components/seo/ProductValueAndCoa";

import {
  Beaker,
  CheckCircle,
  FileCheck,
  Loader2,
  Lock,
  ShieldCheck,
  ShoppingCart,
  Truck,
} from "lucide-react";
import { Header } from "@/components/Header";
import { SearchLandingPromotions } from "@/components/SearchLandingPromotions";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { PinchZoomImage } from "@/components/PinchZoomImage";
import { useCart } from "@/contexts/CartContext";
import { toDlItem, trackAddToCart, trackBeginCheckout, trackViewItem } from "@/lib/dataLayer";
import { toast } from "@/hooks/use-toast";
import { useProductLandingPage } from "@/hooks/useProductLandingPage";
import {
  getRelatedLandingPages,
  SITE_URL,
  type LandingVariant,
} from "@/data/productLandingRegistry";
import { products as CATALOG } from "@/data/products";
import { getPeptideChemistry } from "@/data/peptideChemistry";
import { libraryEntryForProduct } from "@/data/researchLibrary";

import { getProductImage, loadProductImage } from "@/utils/productImages";
import NotFound from "@/pages/NotFound";

const RelatedLandingProducts = lazy(
  () => import("@/components/buy/RelatedLandingProducts")
);

const LEGAL_NOTICE =
  "Research Use Only. This product is intended strictly for laboratory research purposes. It is not intended for consumption, diagnosis, treatment, prevention or clinical application.";

type AnalyticsPayload = Record<string, string | number | undefined>;

function track(event: string, payload: AnalyticsPayload) {
  const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
  gtag?.("event", event, { currency: "USD", ...payload });
}

const ProductSkeleton = () => (
  <div className="container mx-auto px-4 pt-28 pb-16 animate-pulse">
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="aspect-square rounded-xl bg-muted" />
      <div className="space-y-4">
        <div className="h-8 w-2/3 rounded-sm bg-muted" />
        <div className="h-4 w-full rounded-sm bg-muted" />
        <div className="h-4 w-5/6 rounded-sm bg-muted" />
        <div className="h-12 w-1/2 rounded-sm bg-muted" />
      </div>
    </div>
  </div>
);

export default function BuyProductLandingPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { items, addItem, updateQuantity } = useCart();
  const { product, exists, isLoading, isError } = useProductLandingPage(slug);

  const [searchParams] = useSearchParams();
  const requestedVariantId = Number(searchParams.get("variant"));
  const [variantId, setVariantId] = useState<number | null>(
    Number.isFinite(requestedVariantId) && requestedVariantId > 0
      ? requestedVariantId
      : null,
  );
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [imageSrc, setImageSrc] = useState<string>("");
  const viewFired = useRef<string | null>(null);

  const selectedVariant: LandingVariant | undefined = useMemo(() => {
    if (!product) return undefined;
    return (
      product.variants.find((v) => v.id === variantId) ?? product.variants[0]
    );
  }, [product, variantId]);

  // Deep links such as /buy/retatrutide?variant=13 open on that exact size,
  // including on client-side navigation between variant URLs. An absent or
  // cross-product variant falls back to the product's existing default.
  const variantParam = searchParams.get("variant");
  useEffect(() => {
    if (!product) return;
    const fromUrl = Number(variantParam);
    const match = product.variants.find((v) => v.id === fromUrl);
    setVariantId(match?.id ?? product.variants[0]?.id ?? product.id);
  }, [product?.slug, variantParam]);

  useEffect(() => {
    setQuantity(1);
  }, [product?.slug]);

  useEffect(() => {
    const id = selectedVariant?.id ?? product?.id;
    if (!id) return;
    setImageSrc(getProductImage(id));
    let alive = true;
    loadProductImage(id).then((src) => {
      if (alive) setImageSrc(src);
    });
    return () => {
      alive = false;
    };
  }, [selectedVariant?.id, product?.id]);

  useEffect(() => {
    if (!product || viewFired.current === product.slug) return;
    viewFired.current = product.slug;
    track("view_item", {
      product_id: product.id,
      product_name: product.displayName,
      product_slug: product.slug,
      price: product.price,
      quantity: 1,
    });
    trackViewItem(
      toDlItem({
        id: selectedVariant?.id ?? product.id,
        name: selectedVariant?.name ?? product.displayName,
        price: selectedVariant?.price ?? product.price,
        quantity: 1,
        category: product.category,
      }),
    );
  }, [product?.slug]);

  if (!exists) {
    return <NotFound />;
  }

  if (isLoading && !product) return <ProductSkeleton />;

  if (isError && !product) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 pt-28 pb-24 text-center">
          <h1 className="text-3xl font-display mb-4">
            We couldn't load this research product
          </h1>
          <p className="text-muted-foreground mb-6">
            Please refresh the page, or browse the full catalog instead.
          </p>
          <Button asChild>
            <Link to="/research-peptides-for-sale">Shop All Research Products</Link>
          </Button>
        </main>
        <Footer />
      </div>
    );
  }

  if (!product || !selectedVariant) return <ProductSkeleton />;

  const available = product.inStock && selectedVariant.inStock;
  const selectedDocumentation = selectedVariant.documentation;
  const selectedCoaUrl = selectedDocumentation?.coaUrl;
  // Retatrutide shows the selected lot's exact HPLC result (or defers to its
  // COA) instead of a rounded figure; other products keep their existing value.
  const selectedPurity = product.slug === "retatrutide"
    ? (selectedDocumentation?.hplcPurity ?? "See selected lot COA")
    : selectedDocumentation?.purity;
  const selectedPackageContents = selectedVariant.packageContents || product.packageContents;
  const related = getRelatedLandingPages(product.slug, 4);
  const catalogProduct = CATALOG.find((p) => p.id === selectedVariant.id);
  const chemistry = getPeptideChemistry(product.slug);

  const analyticsBase = {
    product_id: product.id,
    product_name: product.displayName,
    product_slug: product.slug,
    variant_id: selectedVariant.id,
    variant_name: selectedVariant.name,
    price: selectedVariant.price,
  };

  const handleSelectVariant = (variant: LandingVariant) => {
    setVariantId(variant.id);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("variant", String(variant.id));
      window.history.replaceState(window.history.state, "", url.toString());
    }
    track("select_variant", {
      ...analyticsBase,
      variant_id: variant.id,
      variant_name: variant.name,
      price: variant.price,
      quantity,
    });
  };

  const addToCart = async () => {
    if (isAdding || !available || !catalogProduct) return false;
    setIsAdding(true);
    try {
      const existing = items.find((i) => i.id === selectedVariant.id);
      if (existing) {
        updateQuantity(selectedVariant.id, existing.quantity + quantity);
        trackAddToCart(
          toDlItem({
            id: selectedVariant.id,
            name: selectedVariant.name,
            price: selectedVariant.priceLabel,
            quantity,
            category: product.category,
          }),
        );
      } else {
        addItem(
          {
            ...catalogProduct,
            name: selectedVariant.name,
            price: selectedVariant.priceLabel,
          },
          quantity,
        );
      }
      track("add_to_cart", { ...analyticsBase, quantity });
      return true;
    } finally {
      setIsAdding(false);
    }
  };

  const handleAddToCart = async () => {
    const ok = await addToCart();
    if (ok) {
      toast({
        title: "Added to cart",
        description: `${selectedVariant.name} × ${quantity}`,
      });
    }
  };

  const handleBuyNow = async () => {
    const ok = await addToCart();
    if (!ok) return;
    track("begin_checkout", { ...analyticsBase, quantity });
    trackBeginCheckout([
      toDlItem({
        id: selectedVariant.id,
        name: selectedVariant.name,
        price: selectedVariant.priceLabel,
        quantity,
        category: product.category,
      }),
    ]);
    navigate("/checkout");
  };

  // Replay a CTA click that happened before this page became interactive.
  const ctaReplayed = useRef(false);
  useEffect(() => {
    if (ctaReplayed.current || !available) return;
    const w = window as unknown as {
      __aflPendingCta?: { cta?: string; path?: string; at?: number } | null;
      __aflHydrated?: boolean;
    };
    w.__aflHydrated = true;
    const pending = w.__aflPendingCta;
    w.__aflPendingCta = null;
    if (!pending || pending.path !== window.location.pathname) return;
    if (pending.at && Date.now() - pending.at > 15000) return;
    ctaReplayed.current = true;
    if (pending.cta === "add-to-cart") void handleAddToCart();
    else if (pending.cta === "buy-now") void handleBuyNow();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [available]);



  // Derived synchronously (not from async image state) so the head tags and
  // JSON-LD payload are stable from first paint and Helmet never emits a
  // second, differing copy of the Product schema.
  const staticImage = getProductImage(selectedVariant.id ?? product.id);
  // Render the hero image in the server HTML so the LCP element starts
  // downloading immediately instead of waiting for hydration.
  const displayImageSrc = imageSrc || staticImage;
  const socialImage = /^https?:\/\//i.test(staticImage)
    ? staticImage
    : staticImage
    ? `${SITE_URL}${staticImage.startsWith("/") ? staticImage : `/${staticImage}`}`
    : `${SITE_URL}/og-image.png`;

  // Visible reviews must match the AggregateRating/Review in the JSON-LD.
  const reviewStats = getProductReviewStats(product.slug);
  const reviewSnapshots = getProductReviewSnapshots(product.slug);

  const seoProduct = {
    id: String(product.id),
    slug: product.slug,
    name: product.displayName,
    shortName: product.shortName,
    reviewStats: getProductReviewStats(product.slug),
    researchProductLabel: "research-grade peptide",
    purity: product.purity,
    hasThirdPartyCoa: true,
    coaUrl: product.coaUrl,
    imageUrl: socialImage,
    casNumber: chemistry?.casNumber,
    synonyms: chemistry?.synonyms,
    molecularFormula: product.molecularFormula,
    molecularWeight: product.molecularWeight,
    storage: product.storage,
    physicalForm: product.form,
    variants: product.variants.map((variant) => ({
      id: String(variant.id),
      label: variant.label,
      price: variant.price,
      sku: variant.sku,
      inStock: variant.inStock,
      url: `${product.canonicalUrl}?variant=${variant.id}`,
    })),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      {
        "@type": "ListItem",
        position: 2,
        name: "Research Peptides",
        item: `${SITE_URL}/research-peptides-for-sale`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: product.displayName,
        item: product.canonicalUrl,
      },
    ],
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: product.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  const purchaseControls = (idSuffix: string) => (
    <div className="space-y-4">
      {product.variants.length > 1 && (
        <fieldset>
          <legend className="text-sm font-medium mb-2">Select strength</legend>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Strength">
            {product.variants.map((variant) => (
              <button
                key={`${idSuffix}-${variant.id}`}
                type="button"
                role="radio"
                aria-checked={variant.id === selectedVariant.id}
                disabled={!variant.inStock}
                onClick={() => handleSelectVariant(variant)}
                className={`rounded-md border px-3 py-2 text-sm font-medium transition-colors ${
                  variant.id === selectedVariant.id
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-muted/40 text-foreground hover:bg-muted"
                } ${!variant.inStock ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                {variant.label} · {variant.priceLabel}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <div className="flex items-center gap-3">
        <label htmlFor={`qty-${idSuffix}`} className="text-sm font-medium">
          Quantity
        </label>
        <input
          id={`qty-${idSuffix}`}
          type="number"
          min={1}
          max={99}
          value={quantity}
          onChange={(e) =>
            setQuantity(Math.min(99, Math.max(1, Number(e.target.value) || 1)))
          }
          className="h-10 w-20 rounded-md border border-border bg-background px-3 text-sm"
        />
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <Button
          className="flex-1"
          data-cta="add-to-cart"
          onClick={handleAddToCart}
          disabled={!available || isAdding}
          aria-label={`Add ${selectedVariant.name} to cart`}
        >
          {isAdding ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <ShoppingCart className="h-4 w-4 mr-2" />
          )}
          {available ? "Add to Cart" : "Out of Stock"}
        </Button>
        <Button
          variant="secondary"
          className="flex-1"
          data-cta="buy-now"
          onClick={handleBuyNow}
          disabled={!available || isAdding}
          aria-label={`Buy ${selectedVariant.name} now`}
        >
          Buy Now
        </Button>
      </div>

    </div>
  );


  return (
    <div className="min-h-screen bg-background">
      <ProductSEO
        product={seoProduct}
        title={product.seoTitle}
        description={product.seoDescription}
        image={socialImage}
        canonical={product.canonicalUrl}
        noindex={product.isIndexable === false}
      />
      <Helmet>
        <meta property="product:price:amount" content={selectedVariant.price.toFixed(2)} />
        <meta property="product:price:currency" content="USD" />
        <meta property="product:availability" content={available ? "in stock" : "out of stock"} />
      </Helmet>

      <SearchLandingPromotions>
        {(announcementVisible) => (
      <main className={`${announcementVisible ? "pt-32" : "pt-24"} pb-16`}>
        {/* SECTION 1 — BREADCRUMBS */}
        <nav aria-label="Breadcrumb" className="container mx-auto px-4 mb-6">
          <ol className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <li><Link to="/" className="hover:text-foreground">Home</Link></li>
            <li aria-hidden="true">›</li>
            <li>
              <Link to="/research-peptides-for-sale" className="hover:text-foreground">
                Research Peptides
              </Link>
            </li>
            <li aria-hidden="true">›</li>
            <li aria-current="page" className="text-foreground">
              {product.displayName}
            </li>
          </ol>
        </nav>

        {/* SECTION 2 — PRODUCT HERO */}
        <section className="container mx-auto px-4">
          <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
            <div className="relative rounded-xl border border-border bg-card p-6 flex items-center justify-center">
              {displayImageSrc ? (
                <PinchZoomImage
                  src={displayImageSrc}
                  alt={`${product.displayName} research peptide vial — lyophilized powder, third-party HPLC tested with lot-matched Certificate of Analysis`}
                  width={480}
                  height={480}
                  fetchPriority="high"
                  className={`w-full h-auto max-w-[420px] object-contain ${!available ? "opacity-60" : ""}`}
                  containerClassName="afl-zoom-square"
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="afl-product-ph"
                />
              )}
              {!available && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden rounded-xl">
                  <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 -rotate-12 bg-destructive/90 py-3 text-center shadow-lg backdrop-blur-sm">
                    <span className="block text-xl font-black uppercase tracking-widest text-destructive-foreground">
                      Out of Stock
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-5">
              <Badge variant="secondary">{product.researchArea}</Badge>
              <h1 className="text-3xl md:text-4xl font-display text-foreground">
                {product.h1}
              </h1>
              <p className="text-muted-foreground leading-relaxed">
                {product.heroSummary}
              </p>


              <div className="flex flex-wrap items-baseline gap-3">
                <span className="text-3xl font-semibold text-foreground">
                  {selectedVariant.priceLabel}
                </span>
                {product.compareAtPrice &&
                  product.compareAtPrice > selectedVariant.price && (
                    <span className="text-muted-foreground line-through">
                      ${product.compareAtPrice.toFixed(2)}
                    </span>
                  )}
                <span
                  className={`text-sm font-medium ${
                    available ? "text-primary" : "text-destructive"
                  }`}
                >
                  {available ? "In stock" : "Out of stock"}
                </span>
              </div>

              <ul className="text-sm text-muted-foreground space-y-1">
                {selectedPurity && (
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-primary" />
                    {selectedPurity} purity (reversed-phase HPLC)
                  </li>
                )}
                <li className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  Third-party lab tested with batch-matched COA
                </li>
                <li className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-primary" />
                  Same-day US dispatch before 2:00 PM ET · free over $300
                </li>
                <li className="flex items-center gap-2">
                  <Lock className="h-4 w-4 text-primary" />
                  Secure checkout
                </li>
              </ul>

              {purchaseControls("hero")}

              {selectedCoaUrl ? (
                <Button asChild variant="outline" className="w-full sm:w-auto">
                  <Link
                    to={selectedCoaUrl}
                    onClick={() =>
                      track("view_coa", { ...analyticsBase, quantity })
                    }
                  >
                    <FileCheck className="h-4 w-4 mr-2" />
                    View COA
                  </Link>
                </Button>
              ) : (
                <p className="text-sm text-muted-foreground">Lot documentation awaiting verification.</p>
              )}

              <p className="text-xs text-muted-foreground border-l-2 border-primary/40 pl-3">
                {LEGAL_NOTICE}
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 3 — QUALITY TRUST BAR */}
        <section className="container mx-auto px-4 mt-12" aria-label="Quality assurance">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { icon: Beaker, label: "Third-party tested" },
              { icon: FileCheck, label: "COA documentation" },
              { icon: Truck, label: "Fast U.S. processing" },
              { icon: Lock, label: "Secure checkout" },
            ].map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-3 text-sm"
              >
                <Icon className="h-4 w-4 text-primary shrink-0" />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 3b — SIZES / COST PER MG + COA VERIFICATION (SEO) */}
        <ProductValueAndCoa
          slug={product.slug}
          displayName={product.displayName}
          coaUrl={product.coaUrl}
          purity={selectedPurity}
          variants={product.variants}
          selectedVariantId={selectedVariant.id}
        />

        {/* SECTION 4 — PRODUCT OVERVIEW */}
        <section className="container mx-auto px-4 mt-14 max-w-4xl">
          <h2 className="text-2xl font-display mb-4">
            What is {product.displayName}?
          </h2>
          <p className="text-muted-foreground leading-relaxed">
            {product.researchOverview}
          </p>
          {product.longForm?.intro && (
            <p className="text-muted-foreground leading-relaxed mt-4">
              {product.longForm.intro}
            </p>
          )}
          {(product.longForm?.mechanism || product.mechanism) && (
            <>
              <h3 className="text-lg font-medium mt-8 mb-2">
                How {product.shortName} works
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                {product.longForm?.mechanism ?? product.mechanism}
              </p>
            </>
          )}
          {product.longForm?.researchSummary && (
            <>
              <h3 className="text-lg font-medium mt-8 mb-2">
                {product.shortName} research summary
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                {product.longForm.researchSummary}
              </p>
            </>
          )}
          {product.primaryReferences?.length ? (
            <>
              <h3 className="text-lg font-medium mt-8 mb-2">
                Primary research references
              </h3>
              <p className="text-sm text-muted-foreground mb-2">
                These publications describe the studied compound. They are not
                an endorsement of Amino Fuel Labs and did not test this lot.
              </p>
              <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-2">
                {product.primaryReferences.map((ref) => (
                  <li key={ref.href} className="break-words">
                    {ref.citation}.{" "}
                    <a
                      href={ref.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary underline underline-offset-4"
                    >
                      {ref.title}
                    </a>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </section>

        {/* SECTION 4B — WHY BUY HERE */}
        {product.longForm?.whyBuyHere?.length ? (
          <section className="container mx-auto px-4 mt-14 max-w-4xl">
            <h2 className="text-2xl font-display mb-4">
              Why researchers buy {product.shortName} from Amino Fuel Labs
            </h2>
            <ul className="list-disc pl-5 text-muted-foreground space-y-2">
              {product.longForm.whyBuyHere.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          </section>
        ) : null}

        {/*
          Competitor-comparison tables and dosing/stacking guidance are
          deliberately not rendered on product sales pages. Study summaries
          live on the editorial research pages instead.
        */}



        {/* SECTION 5 — RESEARCH INFORMATION */}
        <section className="container mx-auto px-4 mt-14 max-w-4xl">
          <h2 className="text-2xl font-display mb-4">
            {product.displayName} technical specifications
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              ["Classification", product.classification],
              ["Research area", product.researchArea],
              ["CAS number", chemistry?.casNumber],
              ["Synonyms", chemistry?.synonyms?.join(" · ")],
              ["Molecular formula", product.molecularFormula],
              ["Molecular weight", product.molecularWeight],
              [
                "Amino acid count",
                chemistry?.aminoAcidCount
                  ? `${chemistry.aminoAcidCount} residues`
                  : undefined,
              ],
              ["Sequence", product.sequence],
              [
                "Physical form",
                product.variants.length > 1
                  ? (selectedDocumentation?.form ?? catalogProduct?.form ?? product.form)
                  : product.form,
              ],
              ["Purity", selectedPurity],
              ["Solubility", chemistry?.solubility],
              ["Storage", product.storage],
              ["Package contents", selectedPackageContents],
            ]

              .filter(([, value]) => Boolean(value))
              .map(([label, value]) => (
                <Card key={label as string}>
                  <CardContent className="p-4">
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">
                      {label}
                    </p>
                    <p className="text-sm text-foreground mt-1">{value}</p>
                  </CardContent>
                </Card>
              ))}
          </div>
          {product.applications.length > 0 && (
            <>
              <h3 className="text-lg font-medium mt-8 mb-3">
                Documented research applications
              </h3>
              <ul className="list-disc pl-5 text-muted-foreground space-y-1">
                {product.applications.slice(0, 6).map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </>
          )}
        </section>

        {/* SECTION 6 — LAB TESTING */}
        <section className="container mx-auto px-4 mt-14 max-w-4xl">
          <h2 className="text-2xl font-display mb-4">
            {product.displayName} lab testing
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {selectedDocumentation?.hplcPurity && (
              <Card><CardContent className="p-4">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">HPLC purity result</p>
                <p className="text-sm mt-1">{selectedDocumentation.hplcPurity}</p>
              </CardContent></Card>
            )}
            {selectedDocumentation?.lotId && (
              <Card><CardContent className="p-4">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Lot / batch</p>
                <p className="text-sm mt-1">{selectedDocumentation.lotId}</p>
              </CardContent></Card>
            )}
            {selectedDocumentation?.testDate && (
              <Card><CardContent className="p-4">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Test date</p>
                <p className="text-sm mt-1">{selectedDocumentation.testDate}</p>
              </CardContent></Card>
            )}
            {selectedDocumentation && (
              <Card><CardContent className="p-4">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Testing method</p>
                <p className="text-sm mt-1">Reversed-phase HPLC with mass-spectrometry identity confirmation</p>
              </CardContent></Card>
            )}
          </div>
          {!selectedDocumentation && (
            <p className="text-sm text-muted-foreground mt-4">Lot documentation awaiting verification.</p>
          )}
          <div className="flex flex-wrap gap-3 mt-5">
            {selectedCoaUrl && (
              <Button asChild variant="outline">
                <Link
                  to={selectedCoaUrl}
                  onClick={() => track("view_coa", { ...analyticsBase, quantity })}
                >
                  View {product.displayName} COA
                </Link>
              </Button>
            )}
            <Button asChild variant="ghost">
              <Link to="/lab-reports">All lab reports</Link>
            </Button>
            {libraryEntryForProduct(product.slug) && (
              <Button asChild variant="ghost">
                <Link to={`/learn/${product.slug}`}>
                  View research reference for {product.shortName}
                </Link>
              </Button>
            )}

          </div>
          {product.longForm?.qualityGuarantee && (
            <p className="text-muted-foreground leading-relaxed mt-6">
              {product.longForm.qualityGuarantee}
            </p>
          )}
          {product.longForm?.shippingPolicy && (
            <>
              <h3 className="text-lg font-medium mt-8 mb-2">
                {product.shortName} shipping and support
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                {product.longForm.shippingPolicy}
              </p>
            </>
          )}
        </section>



        {/* SECTION 6b — CUSTOMER REVIEWS (must match Product JSON-LD) */}
        {reviewStats && reviewSnapshots.length > 0 && (
          <section className="container mx-auto px-4 mt-14 max-w-4xl" aria-label="Customer reviews">
            <h2 className="text-2xl font-display mb-2">
              {product.displayName} customer reviews
            </h2>
            <p className="text-sm text-muted-foreground mb-4">
              <span className="text-primary font-semibold">
                {reviewStats.ratingValue.toFixed(2)} out of 5
              </span>{" "}
              from {reviewStats.reviewCount} approved customer reviews.
            </p>
            <div className="space-y-4">
              {reviewSnapshots.map((r) => (
                <figure key={`${r.author}-${r.datePublished}-${r.body.slice(0, 20)}`} className="rounded-lg border border-border bg-card p-4">
                  <div className="flex items-center justify-between gap-3 mb-1">
                    <figcaption className="font-medium">{r.author}</figcaption>
                    <span className="text-xs text-muted-foreground">
                      {r.rating} / 5 · {r.productName}
                    </span>
                  </div>
                  <blockquote className="text-sm text-muted-foreground">{r.body}</blockquote>
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* SECTION 7 — FAQ */}
        <section className="container mx-auto px-4 mt-14 max-w-4xl">
          <h2 className="text-2xl font-display mb-4">
            {product.displayName} FAQ
          </h2>
          <div className="space-y-4">
            {product.faqs.map((faq) => (
              <div key={faq.q} className="rounded-lg border border-border bg-card p-4">
                <h3 className="font-medium mb-1">{faq.q}</h3>
                <p className="text-sm text-muted-foreground">
                  {faq.a}
                  {faq.href && faq.linkLabel ? (
                    <>
                      {" "}
                      <Link to={faq.href} className="text-primary underline underline-offset-4">
                        {faq.linkLabel}.
                      </Link>
                    </>
                  ) : null}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-muted-foreground">{LEGAL_NOTICE}</p>
        </section>

        {/* SECTION 8 — RELATED PRODUCTS */}
        {related.length > 0 && (
          <section className="container mx-auto px-4 mt-14">
            <h2 className="text-2xl font-display mb-4">Related research products</h2>
            <Suspense fallback={<div className="h-40" />}>
              <RelatedLandingProducts items={related} />
            </Suspense>
          </section>
        )}

        {/* SECTION 8b — INTERNAL LINK HUB (SEO) */}
        <InternalLinkHub currentSlug={product.slug} coaProductId={product.id} />



        {/* SECTION 9 — FINAL PURCHASE AREA */}
        <section className="container mx-auto px-4 mt-14 max-w-4xl">
          <div className="rounded-xl border border-border bg-card p-6 space-y-4">
            <h2 className="text-2xl font-display">
              Order {product.displayName}
            </h2>
            <p className="text-sm text-muted-foreground">
              {selectedVariant.name} · {selectedVariant.priceLabel}
            </p>
            {purchaseControls("footer")}
            <p className="text-xs text-muted-foreground">{LEGAL_NOTICE}</p>
          </div>
        </section>

        {/* SECTION 10 — LEGAL NOTICE */}
        <section className="container mx-auto px-4 mt-10 max-w-4xl">
          <p className="text-xs text-muted-foreground border border-border rounded-lg p-4">
            {LEGAL_NOTICE}{" "}
            <Link to="/disclaimer" className="underline">
              Read the full disclaimer
            </Link>
            .
          </p>
        </section>
      </main>
        )}
      </SearchLandingPromotions>

      <Footer />
    </div>
  );
}
