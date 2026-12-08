import { memo } from "react";
import { Link } from "@/lib/router-compat";
import { productLinks } from "@/data/productLinks";
import { matchBlogProducts } from "@/lib/blogProductMatches";

interface BlogBuyLinksProps {
  postSlug: string;
  postKeywords?: string[];
  postTitle: string;
}

// productLinks already excludes hidden/disabled/non-indexable catalog entries.
// Render real links during SSR; no effect, browser API, or API request required.
export const BlogBuyLinks = memo(function BlogBuyLinks({
  postSlug,
  postKeywords,
  postTitle,
}: BlogBuyLinksProps) {
  const picks = matchBlogProducts(productLinks, {
    slug: postSlug,
    title: postTitle,
    keywords: postKeywords,
  });

  return (
    <section
      aria-labelledby="blog-buy-links-heading"
      className="pb-12 related-products"
    >
      <div className="container mx-auto px-4">
        <div className="max-w-3xl bg-card border border-border rounded-xl p-6">
          <h2
            id="blog-buy-links-heading"
            className="font-display text-xl mb-2 text-foreground"
          >
            {picks.length ? "Products related to this article" : "Explore the research catalog"}
          </h2>
          <p className="text-sm text-muted-foreground mb-5">
            Review product details, available formats and supporting documentation.
            Research use only.
          </p>

          {picks.length > 0 && (
            <ul className="space-y-3 mb-6">
              {picks.map((product) => (
                <li key={product.href}>
                  <Link
                    to={product.href}
                    className="group block p-4 rounded-lg border border-border bg-background/40 hover:border-primary/50 hover:bg-background/70 transition-colors"
                  >
                    <div>
                      <span className="block font-display text-base text-foreground group-hover:text-primary transition-colors">
                        {product.name}
                      </span>
                      <span className="block text-sm text-muted-foreground mt-1">
                        View product information and current options
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <nav aria-label="Research resources" className="pt-4 border-t border-border/50">
            <ul className="flex flex-wrap gap-2">
              <li>
                <Link
                  to="/research-peptides-for-sale"
                  className="inline-block px-3 py-1.5 text-xs rounded-full border border-border text-muted-foreground hover:text-primary hover:border-primary/50 transition-colors"
                >
                  Full research catalog
                </Link>
              </li>
              <li>
                <Link
                  to="/lab-reports"
                  className="inline-block px-3 py-1.5 text-xs rounded-full border border-border text-muted-foreground hover:text-primary hover:border-primary/50 transition-colors"
                >
                  Lab reports and certificates of analysis
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </section>
  );
});

export default BlogBuyLinks;
