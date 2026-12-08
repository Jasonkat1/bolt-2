import { useState, forwardRef, memo, useCallback, lazy, Suspense, useEffect, useRef } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { useNavigate, Link } from "@/lib/router-compat";
import { getProductPagePath } from "@/utils/productPageSlug";
import { productsMinimal, ProductMinimal } from "@/data/productsMinimal";
import { getProductImage, loadProductImage } from "@/utils/productImages";
import { PinchZoomImage } from "@/components/PinchZoomImage";
import { VariantChips, PRODUCT_VARIANTS, VARIANT_CHILD_IDS } from "./VariantChips";
import { CartIcon, InfoIcon, StarIcon } from "@/components/icons/InlineIcons";
import { HIDDEN_PRODUCT_IDS } from "@/data/hiddenProducts";


// Lazy load the full product data and dialog only when needed
const ProductDetailDialog = lazy(() => import("./ProductDetailDialog").then(m => ({ default: m.ProductDetailDialog })));

// Lazy load full product details on demand
const getFullProductData = () => import("@/data/products").then(m => m.products);

// Product image. Every product image is a build-time URL, so the correct src
// is known synchronously on first render: no intersection observer and no
// mount-time async work per card (36 cards x 2 effects was pure hydration
// cost). Native loading="lazy" still defers off-screen downloads.
const ProductImage = memo(forwardRef<HTMLImageElement, { 
  productId: number; 
  name: string; 
  isPriority: boolean;
}>(function ProductImage({ productId, name, isPriority }, ref) {
  const [imageSrc, setImageSrc] = useState(() => getProductImage(productId));
  // Images ship in the server-rendered HTML, so the browser paints them as they
  // arrive; only a variant swap needs the dim-then-fade treatment.
  const [isLoaded, setIsLoaded] = useState(true);
  const imgRef = useRef<HTMLImageElement>(null);
  const mountedIdRef = useRef(productId);

  // Only when the card switches product (variant chip), refresh the image.
  useEffect(() => {
    if (mountedIdRef.current === productId) return;
    mountedIdRef.current = productId;
    setImageSrc(getProductImage(productId));
    setIsLoaded(false);
    loadProductImage(productId).then((src) => {
      if (src) setImageSrc(src);
    });
  }, [productId]);


  return (
    <PinchZoomImage
      ref={(node) => {
        // Handle both refs
        (imgRef as React.MutableRefObject<HTMLImageElement | null>).current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      }}
      src={imageSrc}
      alt={`${name} research peptide vial — lyophilized, 99%+ HPLC purity with lot-matched COA`}
      width={96}
      height={96}
      className={`drop-shadow-[0_0_15px_hsl(185_100%_50%_/_0.3)] transition-opacity duration-200 ${isLoaded ? 'opacity-100' : 'opacity-70'}`}
      // The #products wrapper already sets content-visibility:auto, so per-image
      // content-visibility only added intersection bookkeeping for 36 elements.
      loading={isPriority ? "eager" : "lazy"}
      decoding="async"
      onLoad={isLoaded ? undefined : () => setIsLoaded(true)}
      // "high" fetch priority on 10 grid images starved the render-blocking CSS,
      // font and hero (LCP) of bandwidth on slow connections. Normal/low keeps
      // the SSR markup for crawlers but lets the hero paint first.
      {...({ fetchPriority: isPriority ? "auto" : "low" } as any)}
    />
  );

}));

// Memoized product card for better performance - uses minimal data, wrapped in forwardRef
const ProductCard = memo(forwardRef<HTMLDivElement, {
  product: ProductMinimal;
  onProductClick: (product: ProductMinimal) => void;
  onAddToCart: (e: React.MouseEvent, product: ProductMinimal, variant?: string) => void;
  isPriority?: boolean;
}>(function ProductCard({ product, onProductClick, onAddToCart, isPriority = false }, ref) {
  const variantConfig = PRODUCT_VARIANTS[product.id];
  const [variant, setVariant] = useState<string>(() => variantConfig?.values[0] ?? "");
  const displayPrice = variantConfig ? variantConfig.resolve(variant).price : product.price;
  const visibleName = product.displayName || product.name;
  // Crawlable canonical link to the product's own page (Add to Cart unaffected).
  const productPath = getProductPagePath(product.id);
  const outOfStock = product.inStock === false;
  return (
    <div
      ref={ref}
      className="group pc-card scroll-contain"
      onClick={() => onProductClick(product)}
      role="button"
      tabIndex={0}
      aria-label={`View ${visibleName} details`}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onProductClick(product);
        }
      }}
    >
      {/* Info Badge */}
      <div className="absolute top-1.5 right-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
        <InfoIcon className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
        <span className="sr-only">View {visibleName} details</span>
      </div>

      {/* Category Badge */}
      <div className="pc-head">
        <span className="pc-cat">
          {product.category}
        </span>
        <div className="flex items-center gap-0.5">
          <StarIcon className="w-3 h-3 fill-primary text-primary" />
          <span className="pc-rate">{product.rating}</span>
        </div>
      </div>

      {/* Product Visual - Optimized for scroll perf */}
      <div className="pc-visual perspective-800">
        <div className={outOfStock ? "pc-box product-3d product-3d-hover opacity-40" : "pc-box product-3d product-3d-hover"}>
          <ProductImage 
            productId={variantConfig ? variantConfig.resolve(variant).id : product.id} 
            name={product.name} 
            isPriority={isPriority} 
          />
        </div>
        {outOfStock && (
          <span className="absolute inset-x-2 top-1/2 -translate-y-1/2 text-center text-[10px] font-bold uppercase tracking-wider bg-destructive text-destructive-foreground rounded-full py-1">
            Out of Stock
          </span>
        )}
      </div>

      {/* Product Info - flex-grow to push price/button to bottom */}
      <div className="flex-grow">
        <h3 className="pc-title">
          {productPath ? (
            <Link
              to={productPath}
              className="hover:text-primary transition-colors"
              onClick={(e) => e.stopPropagation()}
            >
              {visibleName}
            </Link>
          ) : (
            visibleName
          )}
        </h3>
        
        {/* Peptide Category */}
        {product.peptideCategory && (
          <p className="pc-sub">
            {product.peptideCategory}
          </p>
        )}
        
        {/* Purity Badge */}
        <div className="mb-1 text-center">
          <span className="pc-purity">
            {product.purity} Pure
          </span>
        </div>

        {/* Learn More link */}
        <div className="mb-1.5 text-center">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onProductClick(product);
            }}
            className="pc-more"
            aria-label={`Learn more about ${visibleName}`}
          >
            <InfoIcon className="w-3 h-3 animate-learn-more-text" aria-hidden="true" />
            <span className="animate-learn-more-text">Learn More</span>
          </button>
        </div>
      </div>

      {/* Price & CTA - Always at bottom */}
      <div className="flex flex-col gap-1 mt-auto">
        {variantConfig && (
          <VariantChips
            value={variant}
            onChange={setVariant}
            options={variantConfig.options}
            size="xs"
            disabled={outOfStock}
          />
        )}
        <span className="pc-price">{displayPrice}</span>
        <Button
          variant={outOfStock ? "secondary" : "default"}
          size="sm"
          type="button"
          disabled={outOfStock}
          className="relative z-10 w-full text-[10px] h-8 pointer-events-auto"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            if (outOfStock) return;
            onAddToCart(e, product, variantConfig ? variant : undefined);
          }}
        >
          {outOfStock ? "Out of Stock" : (<><CartIcon className="w-3 h-3 mr-1" />Add to Cart</>)}
        </Button>
      </div>
    </div>
  );
}));

// Full product data type from lazy-loaded module
type ProductData = Awaited<ReturnType<typeof getFullProductData>>[number];

export const Products = forwardRef<HTMLElement>(function Products(_, ref) {
  // Product images sit below the first screen; only prioritise them when the
  // visitor lands directly on the product section.
  // Match server output on the first client render; fragments are client-only.
  const [directToProducts, setDirectToProducts] = useState(false);
  useEffect(() => {
    const update = () => setDirectToProducts(window.location.hash === "#products");
    update();
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  const { addItem } = useCart();
  const navigate = useNavigate();
  const [selectedProduct, setSelectedProduct] = useState<ProductData | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [fullProducts, setFullProducts] = useState<ProductData[] | null>(null);

  // Load full product data on-demand when opening dialog
  const handleProductClick = useCallback(async (minimalProduct: ProductMinimal) => {
    // Lazy load full products data if not already loaded
    if (!fullProducts) {
      const data = await getFullProductData();
      setFullProducts(data);
      const fullProduct = data.find(p => p.id === minimalProduct.id);
      if (fullProduct) {
        setSelectedProduct(fullProduct);
        setDialogOpen(true);
      }
    } else {
      const fullProduct = fullProducts.find(p => p.id === minimalProduct.id);
      if (fullProduct) {
        setSelectedProduct(fullProduct);
        setDialogOpen(true);
      }
    }
  }, [fullProducts]);

  const handleAddToCart = useCallback((e: React.MouseEvent, product: ProductMinimal, variant?: string) => {
    e.preventDefault();
    e.stopPropagation();
    const cfg = PRODUCT_VARIANTS[product.id];
    const resolved = cfg && variant ? cfg.resolve(variant) : { id: product.id, name: product.name, price: product.price };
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
  }, [addItem, navigate]);

  return (
    <>
      <section ref={ref} className="pt-10 pb-24 relative">
        <div className="container mx-auto px-2 sm:px-4">
          <div className="text-center mb-8">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-3 text-white">
              OUR PRODUCTS
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-3 lg:gap-5 xl:gap-6">
            {productsMinimal.filter(p => !VARIANT_CHILD_IDS.has(p.id) && !HIDDEN_PRODUCT_IDS.has(p.id)).map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                onProductClick={handleProductClick}
                onAddToCart={handleAddToCart}
                isPriority={directToProducts && index < 2}
              />
            ))}
          </div>
        </div>
      </section>

      <Suspense fallback={null}>
        {dialogOpen && (
          <ProductDetailDialog 
            product={selectedProduct}
            open={dialogOpen}
            onOpenChange={setDialogOpen}
          />
        )}
      </Suspense>
    </>
  );
});
