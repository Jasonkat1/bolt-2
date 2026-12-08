import { forwardRef, useState, useEffect } from "react";
import { flushSync } from "react-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Star, FlaskConical, Thermometer, TestTube, Microscope, ExternalLink, FileCheck, Info, CheckCircle2, Tag, Target, Beaker, ChevronDown } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ProductData, getCartProduct } from "@/data/products";
import { useCart } from "@/contexts/CartContext";
import { Link, useNavigate } from "@/lib/router-compat";
import { getProductImage } from "@/utils/productImages";
import { PinchZoomImage } from "@/components/PinchZoomImage";
import { getProductPagePath } from "@/utils/productPageSlug";
import { buildProductMetaDescription } from "@/lib/productMetaDescription";

import { SEO } from "@/components/SEO";
import { VariantChips, PRODUCT_VARIANTS } from "@/components/VariantChips";

interface ProductDetailDialogProps {
  product: ProductData | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// Generate SEO-optimized title for product pages
const getProductSeoTitle = (product: ProductData) => {
  return `Buy ${product.name} | ${product.purity} Purity | Research Peptides`;
};

// Generate SEO keywords for product
const getProductSeoKeywords = (product: ProductData) => {
  const baseName = product.name.replace(/\s*\d+m?g.*$/i, '').trim();
  // Buy-intent + commercial + research keyword set, mirroring the
  // dedicated peptide landing pages so every product in the catalog
  // ships the same rich keyword coverage.
  const buyIntent = [
    `buy ${baseName}`,
    `buy ${baseName} online`,
    `${baseName} for sale`,
    `${baseName} peptide`,
    `order ${baseName}`,
    `${baseName} supplier`,
    `${baseName} USA`,
    `where to buy ${baseName}`,
    `best place to buy ${baseName}`,
    `cheap ${baseName}`,
    `best ${baseName}`,
    `${baseName} price`,
    `${baseName} cost`,
  ];
  const research = [
    `${baseName} research`,
    `${baseName} dosage`,
    `${baseName} benefits`,
    `${baseName} results`,
    `${baseName} review`,
    `${baseName} lab tested`,
    `${baseName} ${product.purity} purity`,
    `${baseName} COA`,
  ];
  const generic = [
    product.name,
    product.category,
    'research peptides',
    'buy research peptides',
    'high purity peptides',
    'COA verified peptides',
    'third-party tested peptides',
    'USA peptide supplier',
    'same-day shipping peptides',
  ];
  // De-duplicate while preserving order.
  return Array.from(new Set([
    ...buyIntent,
    ...research,
    ...(product.researchFocus || []),
    ...(product.applications || []),
    ...generic,
  ]));
};

export const ProductDetailDialog = forwardRef<HTMLDivElement, ProductDetailDialogProps>(
  function ProductDetailDialog({ product, open, onOpenChange }, ref) {
  const { addItem } = useCart();
  const navigate = useNavigate();
  const variantConfig = product ? PRODUCT_VARIANTS[product.id] : undefined;
  const [variant, setVariant] = useState<string>("");

  useEffect(() => {
    setVariant(variantConfig?.values[0] ?? "");
  }, [product?.id, variantConfig]);

  if (!product) return null;

  const displayPrice = variantConfig && variant
    ? variantConfig.resolve(variant).price
    : product.price;

  const handleAddToCart = () => {
    flushSync(() => {
      if (variantConfig && variant) {
        const resolved = variantConfig.resolve(variant);
        const base = getCartProduct(product);
        addItem({ ...base, id: resolved.id, name: resolved.name, price: resolved.price });
      } else {
        addItem(getCartProduct(product));
      }
    });
    onOpenChange(false);
    navigate("/cart");
  };

  // Parse price to number
  const priceNumber = parseFloat(displayPrice.replace(/[$,]/g, ''));
  const outOfStock = product.inStock === false;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open && (
        <SEO
          title={getProductSeoTitle(product)}
          description={buildProductMetaDescription(product.displayName ?? product.name)}
          type="product"
          keywords={getProductSeoKeywords(product)}
          canonical={`/coa/${product.id}`}
          product={{
            price: priceNumber,
            currency: 'USD',
            availability: outOfStock ? 'OutOfStock' : 'InStock',
            brand: 'Amino Fuel Labs',
            sku: product.batchNumber,
          }}
        />
      )}
      <DialogContent className="max-w-4xl lg:max-w-6xl xl:max-w-7xl max-h-[90vh] overflow-y-auto bg-card border-border">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <Badge variant="outline" className="text-xs">
              {product.category}
            </Badge>
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 fill-primary text-primary" />
              <span className="text-sm text-muted-foreground">{product.rating}</span>
            </div>
          </div>
          <DialogTitle className="font-display text-3xl text-foreground">
            {product.displayName || product.name}
          </DialogTitle>
        </DialogHeader>

        <div className="grid md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-8 lg:gap-12 mt-4">
          {/* Left Column - Image & Price */}
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-muted/30 via-card to-muted/20 rounded-xl p-8 flex items-center justify-center perspective-800 overflow-hidden">
              <div className="product-3d-dialog product-shadow relative">
                <PinchZoomImage
                  src={getProductImage(
                    variantConfig && variant ? variantConfig.resolve(variant).id : product.id
                  )}
                  alt={product.name}
                  width={192}
                  height={192}
                  containerClassName="afl-zoom-192"
                  className="drop-shadow-[0_0_25px_hsl(185_100%_50%_/_0.4)] afl-zoom-depth-40"
                  loading="eager"
                  decoding="async"
                />

              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-3xl font-display text-foreground">{displayPrice}</span>
                <div className="flex items-center gap-2">
                  {outOfStock && (
                    <Badge className="bg-destructive text-destructive-foreground border-destructive">Out of Stock</Badge>
                  )}
                  <Badge className="bg-primary/20 text-primary border-primary/30">
                    {product.purity} Pure
                  </Badge>
                </div>
              </div>

              {variantConfig && (
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-foreground">
                    Select Option
                  </label>
                  <VariantChips
                    value={variant}
                    onChange={setVariant}
                    options={variantConfig.options}
                    size="md"
                    disabled={outOfStock}
                  />
                </div>
              )}

              <Button onClick={handleAddToCart} className="w-full" size="lg" disabled={outOfStock} variant={outOfStock ? "secondary" : "default"}>
                {outOfStock ? "Out of Stock" : (<><ShoppingCart className="w-5 h-5 mr-2" />Add to Cart</>)}
              </Button>
            </div>

            {/* Description */}
            <Accordion type="single" collapsible className="bg-muted/20 rounded-lg border-0">
              <AccordionItem value="description" className="border-0">
                <AccordionTrigger className="px-4 py-3 hover:no-underline">
                  <span className="font-semibold text-foreground flex items-center gap-2">
                    <FlaskConical className="w-4 h-4 text-primary" />
                    Description
                  </span>
                </AccordionTrigger>
                <AccordionContent className="px-4 pb-4">
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {product.description}
                  </p>
                </AccordionContent>
              </AccordionItem>
            </Accordion>

            {/* Benefits */}
            {product.benefits && product.benefits.length > 0 && (
              <div className="space-y-3">
                <h3 className="font-semibold text-foreground flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                  Key Benefits
                </h3>
                <ul className="space-y-2">
                  {product.benefits.map((benefit, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <span className="text-primary mt-0.5">•</span>
                      <span className="text-muted-foreground">{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right Column - Detailed Info */}
          <div className="space-y-6">
            {/* Molecular Information */}
            <Accordion type="single" collapsible className="bg-muted/20 rounded-lg border-0">
              <AccordionItem value="molecular-info" className="border-0">
                <AccordionTrigger className="px-4 py-3 hover:no-underline">
                  <span className="font-semibold text-foreground flex items-center gap-2">
                    <Microscope className="w-4 h-4 text-primary" />
                    Molecular Information
                  </span>
                </AccordionTrigger>
                <AccordionContent className="px-4 pb-4">
                  <div className="grid gap-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Molecular Formula:</span>
                      <span className="text-foreground font-mono text-xs">{product.molecularFormula}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Molecular Weight:</span>
                      <span className="text-foreground">{product.molecularWeight}</span>
                    </div>
                    {product.sequence && (
                      <div className="flex flex-col gap-1">
                        <span className="text-muted-foreground">Amino Acid Sequence:</span>
                        <span className="text-foreground font-mono text-xs bg-muted/50 p-2 rounded-sm break-all">
                          {product.sequence}
                        </span>
                      </div>
                    )}
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>

            {/* Product Specifications */}
            <Accordion type="single" collapsible className="bg-muted/20 rounded-lg border-0">
              <AccordionItem value="product-specs" className="border-0">
                <AccordionTrigger className="px-4 py-3 hover:no-underline">
                  <span className="font-semibold text-foreground flex items-center gap-2">
                    <TestTube className="w-4 h-4 text-primary" />
                    Product Specifications
                  </span>
                </AccordionTrigger>
                <AccordionContent className="px-4 pb-4">
                  <div className="grid gap-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Form:</span>
                      <span className="text-foreground">{product.form}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Appearance:</span>
                      <span className="text-foreground">{product.appearance}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Solubility:</span>
                      <span className="text-foreground">{product.solubility}</span>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>

            {/* Storage & Handling */}
            <Accordion type="single" collapsible className="bg-muted/20 rounded-lg border-0">
              <AccordionItem value="storage-handling" className="border-0">
                <AccordionTrigger className="px-4 py-3 hover:no-underline">
                  <span className="font-semibold text-foreground flex items-center gap-2">
                    <Thermometer className="w-4 h-4 text-primary" />
                    Storage & Handling
                  </span>
                </AccordionTrigger>
                <AccordionContent className="px-4 pb-4">
                  <p className="text-sm text-foreground">{product.storage}</p>
                </AccordionContent>
              </AccordionItem>
            </Accordion>

            {/* Quality Control - hidden for HGH per product request */}
            {product.id !== 33 && (
              <Accordion type="single" collapsible className="bg-muted/20 rounded-lg border-0">
                <AccordionItem value="quality-control" className="border-0">
                  <AccordionTrigger className="px-4 py-3 hover:no-underline">
                    <span className="font-semibold text-foreground">Quality Control</span>
                  </AccordionTrigger>
                  <AccordionContent className="px-4 pb-4">
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <span className="text-muted-foreground">Batch Number:</span>
                        <p className="text-foreground font-mono text-xs">{product.batchNumber}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Test Date:</span>
                        <p className="text-foreground">{product.testDate}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">HPLC Purity:</span>
                        <p className="text-foreground font-semibold text-primary">{product.hplcPurity}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">MS Purity:</span>
                        <p className="text-foreground font-semibold text-primary">{product.msPurity}</p>
                      </div>
                      <div className="col-span-2">
                        <span className="text-muted-foreground">Endotoxin Level:</span>
                        <p className="text-foreground">{product.endotoxin}</p>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            )}

            {/* Peptide Category & Applications */}
            {(product.peptideCategory || (product.applications && product.applications.length > 0)) && (
              <Accordion type="single" collapsible className="bg-muted/20 rounded-lg border-0">
                <AccordionItem value="peptide-classification" className="border-0">
                  <AccordionTrigger className="px-4 py-3 hover:no-underline">
                    <span className="font-semibold text-foreground flex items-center gap-2">
                      <Tag className="w-4 h-4 text-primary" />
                      Peptide Classification
                    </span>
                  </AccordionTrigger>
                  <AccordionContent className="px-4 pb-4">
                    <div className="space-y-3">
                      {product.peptideCategory && (
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground text-sm">Category:</span>
                          <Badge className="bg-primary/20 text-primary border-primary/30">
                            {product.peptideCategory}
                          </Badge>
                        </div>
                      )}
                      {product.applications && product.applications.length > 0 && (
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Target className="w-4 h-4 text-primary" />
                            <span className="text-muted-foreground text-sm">Research Applications:</span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {product.applications.map((app, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {app}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            )}

            {/* Research Dosing */}
            {product.researchDosing && (
              <div className="bg-primary/10 rounded-lg p-4 space-y-2 border border-primary/30">
                <h3 className="font-semibold text-foreground flex items-center gap-2">
                  <Beaker className="w-4 h-4 text-primary" />
                  Research Dosing
                </h3>
                <p className="text-sm text-foreground leading-relaxed">
                  {product.researchDosing}
                </p>
              </div>
            )}

            {/* Research Focus Areas */}
            <div className="space-y-3">
              <h3 className="font-semibold text-foreground">Research Focus Areas</h3>
              <div className="flex flex-wrap gap-2">
                {product.researchFocus.map((focus, index) => (
                  <Badge key={index} variant="secondary" className="text-xs">
                    {focus}
                  </Badge>
                ))}
              </div>
            </div>

            {/* SEO Backlinks Section */}
            <div className="bg-primary/5 rounded-lg p-4 space-y-3 border border-primary/20">
              <h3 className="font-semibold text-foreground flex items-center gap-2">
                <ExternalLink className="w-4 h-4 text-primary" />
                Related Resources
              </h3>
              <div className="grid gap-2 text-sm">
                {getProductPagePath(product.id) && (
                  <Link
                    to={getProductPagePath(product.id)!}
                    className="flex items-center gap-2 text-primary hover:text-primary/80 transition-colors font-semibold"
                    onClick={() => onOpenChange(false)}
                  >
                    <ExternalLink className="w-4 h-4" />
                    Full {product.name} buy page — research, dosing & pricing
                  </Link>
                )}
                <Link 
                  to={`/coa/${product.id}`}
                  className="flex items-center gap-2 text-primary hover:text-primary/80 transition-colors"
                  onClick={() => onOpenChange(false)}
                >
                  <FileCheck className="w-4 h-4" />
                  View Certificate of Analysis (COA)
                </Link>
                <Link 
                  to="/peptide-info"
                  className="flex items-center gap-2 text-primary hover:text-primary/80 transition-colors"
                  onClick={() => onOpenChange(false)}
                >
                  <Info className="w-4 h-4" />
                  Learn About {product.category} Peptides
                </Link>
                <Link 
                  to="/lab-reports"
                  className="flex items-center gap-2 text-primary hover:text-primary/80 transition-colors"
                  onClick={() => onOpenChange(false)}
                >
                  <Microscope className="w-4 h-4" />
                  View All Lab Reports
                </Link>
                <Link 
                  to="/faq"
                  className="flex items-center gap-2 text-primary hover:text-primary/80 transition-colors"
                  onClick={() => onOpenChange(false)}
                >
                  <FlaskConical className="w-4 h-4" />
                  Reconstitution & Storage FAQ
                </Link>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
});
