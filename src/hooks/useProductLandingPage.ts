import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { normalizeSlug } from "@/utils/productSlug";
import {
  getProductLanding,
  type ProductLandingEntry,
} from "@/data/productLandingRegistry";

export interface ProductLandingResult extends ProductLandingEntry {
  /** true when live catalog data was merged over the static registry entry */
  live: boolean;
}

/**
 * Resolves a /buy/:slug landing page.
 *
 * The static registry (derived from the existing catalog) provides content and
 * variant/product ids so the page renders instantly and works offline-first.
 * A single Supabase query for the same slug then refreshes price, stock and any
 * manually approved SEO fields. No second product source is created.
 */
export function useProductLandingPage(slug?: string) {
  const normalizedSlug = normalizeSlug(slug || "");
  const base = getProductLanding(normalizedSlug);

  const [product, setProduct] = useState<ProductLandingResult | null>(base ? { ...base, live: false } : null);
  const [isLoading, setIsLoading] = useState(Boolean(base));
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    let active = true;
    setProduct(base ? { ...base, live: false } : null);
    setIsLoading(Boolean(base));
    setIsError(false);
    if (!base || !normalizedSlug) return;

    void (async () => {
      try {

      const { data, error } = await (supabase.from("products") as any)
        .select(
          "id, name, price, in_stock, purity, form, storage, sku, seo_title, seo_description, short_description, research_overview, coa_url, canonical_url, is_indexable, landing_page_enabled, landing_page_slug"
        )
        .eq("landing_page_slug", normalizedSlug)
        .maybeSingle();

        if (error) throw error;
        if (!data) return;

      const price = typeof data.price === "number" ? data.price : base.price;

        if (!active) return;
        setProduct({
        ...base,
        live: true,
        price,
        priceLabel: `$${price.toFixed(2)}`,
        inStock: data.in_stock ?? base.inStock,
        purity: data.purity || base.purity,
        form: data.form || base.form,
        storage: data.storage || base.storage,
        sku: data.sku || base.sku,
        seoTitle: data.seo_title || base.seoTitle,
        // Product descriptions use one approved catalog-wide template. Live
        // database copy must not replace it after hydration.
        seoDescription: base.seoDescription,
        shortDescription: data.short_description || base.shortDescription,
        researchOverview: data.research_overview || base.researchOverview,
        coaUrl: data.coa_url || base.coaUrl,
        canonicalUrl: data.canonical_url || base.canonicalUrl,
        isIndexable: data.is_indexable ?? base.isIndexable,
        landingPageEnabled: data.landing_page_enabled ?? base.landingPageEnabled,
        variants: base.variants.map((v) =>
          v.id === base.id ? { ...v, price, priceLabel: `$${price.toFixed(2)}` } : v
        ),
        });
      } catch {
        if (active) setIsError(true);
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => { active = false; };
  }, [normalizedSlug]);

  return {
    slug: normalizedSlug,
    product,
    exists: Boolean(base),
    isLoading,
    isError,
  };
}
