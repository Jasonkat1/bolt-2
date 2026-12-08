// LabReports component - optimized with CSS animations
import { forwardRef, useState, useEffect } from "react";
import { Link } from "@/lib/router-compat";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { products as allProducts } from "@/data/products";
import { isHiddenProductId } from "@/data/hiddenProducts";
import { FileCheck, Shield, FlaskConical, Microscope, CheckCircle2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getProductImage, loadProductImage } from "@/utils/productImages";
import { PinchZoomImage } from "@/components/PinchZoomImage";


// Hook to load product image with lazy loading support
const useProductImage = (productId: number): string => {
  const [imageSrc, setImageSrc] = useState(() => getProductImage(productId));

  useEffect(() => {
    loadProductImage(productId).then(setImageSrc);
  }, [productId]);

  return imageSrc;
};

// Product image component with proper loading
const ProductCOAImage = ({ productId, productName }: { productId: number; productName: string }) => {
  const imageSrc = useProductImage(productId);

  return (
    <PinchZoomImage
      src={imageSrc}
      alt={productName}
      className="p-2"
      loading="lazy"
    />
  );
};


const getAccentColor = (color: string) => {
  switch (color) {
    case "cyan":
      return "text-neon-cyan";
    case "lime":
      return "text-neon-lime";
    case "magenta":
      return "text-neon-magenta";
    default:
      return "text-primary";
  }
};

const getBorderColor = (color: string) => {
  switch (color) {
    case "cyan":
      return "border-neon-cyan/30";
    case "lime":
      return "border-neon-lime/30";
    case "magenta":
      return "border-neon-magenta/30";
    default:
      return "border-border";
  }
};

const products = allProducts.filter((p) => !isHiddenProductId(p.id));

export const LabReports = forwardRef<HTMLElement>(function LabReports(_, ref) {
  return (
    <section ref={ref} className="py-24 relative">
      <div className="w-full px-4 lg:px-8 xl:px-10 2xl:px-16">
        <div className="text-center mb-16 animate-fade-in">
          <div className="flex items-center justify-center gap-3 mb-4">
            <FlaskConical className="w-10 h-10 text-neon-cyan" />
            <h2 className="font-display text-5xl md:text-7xl">
              <span className="text-white text-3d">LAB </span>
              <span className="text-white text-3d">REPORTS</span>
            </h2>
          </div>
          <p className="text-white text-lg max-w-2xl mx-auto">
            Third-party tested with HPLC/MS verification. Every batch comes with a Certificate of Analysis (COA).
          </p>
        </div>

        {/* Trust Badges */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12 animate-fade-in" style={{ animationDelay: '100ms' }}>
          {[
            { icon: Shield, label: "Third-Party Tested", value: "Independent Labs" },
            { icon: FileCheck, label: "COA Per Batch", value: "Full Traceability" },
            { icon: Microscope, label: "HPLC/MS Analysis", value: "99%+ Purity Standard" },
            { icon: CheckCircle2, label: "Quality Assured", value: "Research Grade" },
          ].map((badge, index) => (
            <div
              key={badge.label}
              className="bg-card border border-border rounded-lg p-4 text-center"
            >
              <badge.icon className="w-8 h-8 text-neon-cyan mx-auto mb-2" />
              <p className="text-sm font-semibold text-foreground">{badge.label}</p>
              <p className="text-xs text-muted-foreground">{badge.value}</p>
            </div>
          ))}
        </div>

        {/* Product COA Tabs */}
        <Tabs defaultValue={products[0].name} className="w-full">
          <TabsList className="flex flex-wrap justify-center gap-2 lg:gap-3 bg-transparent h-auto mb-8 lg:mb-12 pb-2 w-full">
            {products.map((product) => (
              <TabsTrigger
                key={product.id}
                value={product.name}
                className={`px-4 lg:px-6 xl:px-8 lg:flex-1 lg:text-center h-9 min-h-9 text-sm font-medium leading-none whitespace-nowrap rounded-full border text-white ${getBorderColor(product.color)} data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all`}
              >
                {product.name}
              </TabsTrigger>
            ))}
          </TabsList>

          {products.map((product) => (
            <TabsContent key={product.id} value={product.name}>
              <div
                className={`bg-card border ${getBorderColor(product.color)} rounded-xl p-6 md:p-8 lg:p-10 xl:p-12 animate-fade-in text-white lg:min-h-[520px]`}
              >
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 lg:mb-12 gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 md:w-24 md:h-24 rounded-lg overflow-hidden bg-muted/50 flex-shrink-0 border border-border">
                      <ProductCOAImage productId={product.id} productName={product.name} />
                    </div>
                    <div>
                      <h3 className={`font-display text-3xl md:text-4xl ${getAccentColor(product.color)}`}>
                        {product.name}
                      </h3>
                      <p className="text-white/80">Certificate of Analysis</p>
                    </div>
                  </div>
                  <Link to={`/coa/${product.id}`}>
                    <Button variant="outline" className="gap-2">
                      <ExternalLink className="w-4 h-4" />
                      View Full COA
                    </Button>
                  </Link>
                </div>

                {/* COA Content */}
                <div className="grid md:grid-cols-2 lg:grid-cols-[1.15fr_1fr_1fr_0.95fr] xl:grid-cols-[1.25fr_1fr_1fr_1fr] gap-8 lg:gap-8 xl:gap-12">
                  {/* Left Column - Product Info */}
                  <div className="space-y-6 lg:space-y-10">
                    <div>
                      <h4 className="font-semibold text-white mb-3 flex items-center gap-2">
                        <FileCheck className="w-5 h-5 text-neon-cyan" />
                        Product Information
                      </h4>
                      <div className="bg-muted/50 rounded-lg p-4 space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-white/80">Batch Number:</span>
                          <span className="text-white font-mono">{product.batchNumber}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-white/80">Test Date:</span>
                          <span className="text-white">{product.testDate}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-white/80">Form:</span>
                          <span className="text-white">{product.form}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-white/80">Appearance:</span>
                          <span className="text-white">{product.appearance}</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold text-white mb-3">Molecular Data</h4>
                      <div className="bg-muted/50 rounded-lg p-4 space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-white/80">Formula:</span>
                          <span className="text-white font-mono">{product.molecularFormula}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-white/80">Weight:</span>
                          <span className="text-white">{product.molecularWeight}</span>
                        </div>
                        {product.sequence && (
                          <div className="pt-2 border-t border-border">
                            <span className="text-white/80 block mb-1">Sequence:</span>
                            <span className="text-white font-mono text-xs break-all">{product.sequence}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Middle Column - Test Results */}
                  <div className="space-y-6 lg:space-y-10">
                    <div>
                      <h4 className="font-semibold text-white mb-3 flex items-center gap-2">
                        <Microscope className="w-5 h-5 text-neon-lime" />
                        Purity Analysis
                      </h4>
                      <div className="bg-muted/50 rounded-lg p-4 space-y-4">
                        <div>
                          <div className="flex justify-between mb-2">
                            <span className="text-white/80">HPLC Purity</span>
                            <span className={`font-semibold ${getAccentColor(product.color)}`}>{product.hplcPurity}</span>
                          </div>
                          <div className="w-full bg-muted rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${product.color === 'cyan' ? 'bg-neon-cyan' : product.color === 'lime' ? 'bg-neon-lime' : 'bg-neon-magenta'}`}
                              style={{ width: product.hplcPurity }}
                            />
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between mb-2">
                            <span className="text-white/80">MS Purity</span>
                            <span className={`font-semibold ${getAccentColor(product.color)}`}>{product.msPurity}</span>
                          </div>
                          <div className="w-full bg-muted rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${product.color === 'cyan' ? 'bg-neon-cyan' : product.color === 'lime' ? 'bg-neon-lime' : 'bg-neon-magenta'}`}
                              style={{ width: product.msPurity }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column - Specs & Focus */}
                  <div className="grid gap-6 md:col-span-2 lg:col-span-2 lg:grid-cols-2 xl:gap-10">
                    <div>
                      <h4 className="font-semibold text-white mb-3">Quality Specifications</h4>
                      <div className="bg-muted/50 rounded-lg p-4 space-y-2 text-sm">
                        <div className="flex justify-between items-center">
                          <span className="text-white/80">Endotoxin Level:</span>
                          <span className="text-neon-lime font-semibold flex items-center gap-1">
                            <CheckCircle2 className="w-4 h-4" />
                            {product.endotoxin}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-white/80">Solubility:</span>
                          <span className="text-white">{product.solubility}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-white/80">Storage:</span>
                          <span className="text-white">{product.storage}</span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-semibold text-white mb-3">Research Focus Areas</h4>
                      <div className="flex flex-wrap gap-2">
                        {product.researchFocus.map((focus) => (
                          <span
                            key={focus}
                            className={`px-3 py-1 rounded-full text-xs font-medium border ${getBorderColor(product.color)} ${getAccentColor(product.color)}`}
                          >
                            {focus}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Disclaimer */}
                <div className="mt-8 p-4 bg-muted/30 rounded-lg border border-border">
                  <p className="text-xs text-white/80">
                    <strong>Disclaimer:</strong> For Research Use Only. 
                    Supply is limited strictly to laboratory research, analytical assay development, or investigative procedures only. 
                    The statements made have not been evaluated by the FDA.
                  </p>
                </div>
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </section>
  );
});
