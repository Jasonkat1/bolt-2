import { PRODUCT_VARIANTS } from "@/components/VariantChips";
import { products, type ProductData } from "@/data/products";

export interface ProductVariantDocumentation {
  productId: number;
  variantId: number;
  lotId: string;
  coaUrl: string;
  purity: string;
  hplcPurity: string;
  msPurity: string;
  testDate: string;
  form: string;
  packageContents: string;
}

const productById = new Map<number, ProductData>(products.map((product) => [product.id, product]));

/**
 * Resolve one variant's current catalog lot without borrowing documentation
 * from its parent or a sibling strength.
 */
export function resolveProductVariantDocumentation(
  productId: number,
  variantId: number,
  currentInventoryLotId: string | undefined,
): ProductVariantDocumentation | undefined {
  const config = PRODUCT_VARIANTS[productId];
  const configuredVariantIds = config
    ? config.options.map((option) => config.resolve(option.value).id)
    : [productId];

  if (!configuredVariantIds.includes(variantId)) return undefined;

  const variant = productById.get(variantId);
  if (!variant?.batchNumber || variant.batchNumber !== currentInventoryLotId) return undefined;
  if (!variant.testDate || !variant.hplcPurity || !variant.msPurity) return undefined;

  return {
    productId,
    variantId,
    lotId: variant.batchNumber,
    coaUrl: `/coa/${variant.id}`,
    purity: variant.purity,
    hplcPurity: variant.hplcPurity,
    msPurity: variant.msPurity,
    testDate: variant.testDate,
    form: variant.form,
    packageContents: `1 × ${variant.form} vial of ${variant.name}, batch-matched Certificate of Analysis, and handling documentation.`,
  };
}