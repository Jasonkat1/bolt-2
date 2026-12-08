import { Link } from "@/lib/router-compat";
import { productLinks } from "@/data/productLinks";

export function ProductFooterLinks() {
  return (
    <nav
      aria-label="Research products"
      className="grid grid-cols-2 gap-x-6 gap-y-3 md:grid-cols-3 lg:grid-cols-5"
    >
      {productLinks.map((product) => (
        <Link
          key={product.slug}
          to={product.href}
          className="text-sm text-white hover:text-primary transition-colors"
        >
          {product.name} Research Material
        </Link>
      ))}
    </nav>
  );
}

export default ProductFooterLinks;
