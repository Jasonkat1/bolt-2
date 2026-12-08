import { Link } from "@/lib/router-compat";
import {
  categoryLabels,
  getProductsByCategory,
  productCategories,
  productLinks,
} from "@/data/productLinks";

export function ProductDirectory() {
  return (
    <section className="container mx-auto px-4 py-16">
      <header className="max-w-3xl mb-12">
        <h1 className="font-display text-3xl md:text-5xl text-foreground mb-4">
          Browse All Research Products
        </h1>
        <p className="text-muted-foreground">
          Explore {productLinks.length} laboratory research products organized by
          research category. All product strengths are grouped under one canonical
          product page to prevent duplicate content.
        </p>
      </header>

      <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
        {productCategories.map((category) => {
          const categoryProducts = getProductsByCategory(category);
          return (
            <div key={category} className="rounded-lg border border-border p-6">
              <h2 className="font-display text-lg text-foreground mb-4">
                {categoryLabels[category]}
              </h2>
              <ul className="space-y-3">
                {categoryProducts.map((product) => (
                  <li key={product.slug}>
                    <Link
                      to={product.href}
                      className="group block text-sm text-foreground hover:text-primary transition-colors"
                    >
                      <span className="font-medium">{product.name}</span>
                      <span className="block text-xs text-muted-foreground group-hover:text-primary">
                        View research information
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      <p className="mt-12 text-xs text-muted-foreground">
        For laboratory research use only. Not for consumption of any kind.
      </p>
    </section>
  );
}

export default ProductDirectory;
