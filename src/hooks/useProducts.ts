import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { products as localProducts, ProductData } from "@/data/products";

export interface DatabaseProduct {
  id: number;
  name: string;
  slug: string;
  category: string;
  peptide_category: string | null;
  price: number;
  purity: string;
  rating: number;
  description: string | null;
  color: string | null;
  molecular_formula: string | null;
  molecular_weight: string | null;
  sequence: string | null;
  form: string | null;
  storage: string | null;
  research_focus: string[] | null;
  applications: string[] | null;
  benefits: string[] | null;
  sku: string | null;
  in_stock: boolean | null;
  created_at: string;
  updated_at: string;
}

// Transform database product to match the existing ProductData interface
function transformToProductData(dbProduct: DatabaseProduct): ProductData {
  return {
    id: dbProduct.id,
    name: dbProduct.name,
    category: dbProduct.category,
    price: `$${dbProduct.price.toFixed(2)}`,
    purity: dbProduct.purity,
    rating: dbProduct.rating,
    description: dbProduct.description || "",
    color: dbProduct.color || "",
    molecularFormula: dbProduct.molecular_formula || "",
    molecularWeight: dbProduct.molecular_weight || "",
    sequence: dbProduct.sequence || undefined,
    form: dbProduct.form || "",
    storage: dbProduct.storage || "",
    researchFocus: dbProduct.research_focus || [],
    benefits: dbProduct.benefits || [],
    peptideCategory: dbProduct.peptide_category || undefined,
    applications: dbProduct.applications || undefined,
    // Default values for fields not in DB
    batchNumber: "",
    testDate: "",
    hplcPurity: "",
    msPurity: "",
    endotoxin: "",
    appearance: "",
    solubility: "",
  };
}

async function fetchProducts(): Promise<ProductData[]> {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("in_stock", true)
    .order("name");

  if (error) {
    console.error("Error fetching products from database:", error);
    // Fallback to local products if DB fetch fails
    return localProducts;
  }

  // If no products in DB yet, return local products
  if (!data || data.length === 0) {
    console.log("No products in database, using local fallback");
    return localProducts;
  }

  return data.map(transformToProductData);
}

async function fetchProductById(id: number): Promise<ProductData | null> {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Error fetching product:", error);
    // Fallback to local product
    return localProducts.find((p) => p.id === id) || null;
  }

  if (!data) {
    // Fallback to local product
    return localProducts.find((p) => p.id === id) || null;
  }

  return transformToProductData(data);
}

async function fetchProductBySlug(slug: string): Promise<ProductData | null> {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    console.error("Error fetching product by slug:", error);
    return null;
  }

  if (!data) {
    return null;
  }

  return transformToProductData(data);
}

async function fetchProductsByCategory(category: string): Promise<ProductData[]> {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("category", category)
    .eq("in_stock", true)
    .order("name");

  if (error) {
    console.error("Error fetching products by category:", error);
    return localProducts.filter((p) => p.category === category);
  }

  if (!data || data.length === 0) {
    return localProducts.filter((p) => p.category === category);
  }

  return data.map(transformToProductData);
}

export function useProducts() {
  return useQuery({
    queryKey: ["products"],
    queryFn: fetchProducts,
    staleTime: 10 * 60 * 1000, // 10 minutes - products don't change often
    gcTime: 60 * 60 * 1000, // 1 hour cache
    refetchOnWindowFocus: false, // Don't refetch on tab focus
    refetchOnReconnect: false, // Don't refetch on reconnect
    retry: 2, // Retry twice on failure
  });
}

export function useProduct(id: number) {
  return useQuery({
    queryKey: ["product", id],
    queryFn: () => fetchProductById(id),
    enabled: !!id,
    staleTime: 10 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
}

export function useProductBySlug(slug: string) {
  return useQuery({
    queryKey: ["product", "slug", slug],
    queryFn: () => fetchProductBySlug(slug),
    enabled: !!slug,
    staleTime: 10 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
}

export function useProductsByCategory(category: string) {
  return useQuery({
    queryKey: ["products", "category", category],
    queryFn: () => fetchProductsByCategory(category),
    enabled: !!category,
    staleTime: 10 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
}

export function useRefreshProducts() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ["products"] });
}
