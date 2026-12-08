import { memo } from "react";
import { Link } from "@/lib/router-compat";
import { ArrowRight, Calendar, Clock, BookOpen } from "lucide-react";
import { getRelatedPostsByPeptide } from "@/data/blogPosts";
import { Helmet } from "@/lib/helmet-compat";
import { formatPostDate } from "@/lib/postDate";

const BASE_URL = "https://www.aminofuellabs.com";

interface RelatedArticlesProps {
  /** The peptide product slug, e.g. "retatrutide", "bpc-157" */
  peptideSlug: string;
  /** Optional override for the section heading */
  heading?: string;
  /** Number of posts to display (default 3) */
  limit?: number;
}

/**
 * Displays curated blog articles related to a specific peptide product.
 * Used on each peptide product page to drive internal SEO link equity
 * to the research blog.
 */
export const RelatedArticles = memo(function RelatedArticles({
  peptideSlug,
  heading = "Related Research Articles",
  limit = 3,
}: RelatedArticlesProps) {
  const posts = getRelatedPostsByPeptide(peptideSlug, limit);
  if (posts.length === 0) return null;

  // ItemList JSON-LD lets search engines understand this list of related
  // articles is a curated set associated with the current peptide page,
  // strengthening internal link signals and rich-result eligibility.
  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: heading,
    itemListOrder: "https://schema.org/ItemListOrderAscending",
    numberOfItems: posts.length,
    itemListElement: posts.map((post, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${BASE_URL}/blog/${post.slug}`,
      name: post.seoTitle ?? post.title,
      image: post.image,
      description: post.metaDescription,
    })),
  };

  return (
    <section
      aria-labelledby="related-articles-heading"
      className="py-16 border-t border-border bg-card/20"
    >
      <Helmet>
        <script type="application/ld+json">
          {JSON.stringify(itemListJsonLd)}
        </script>
      </Helmet>
      <div className="container mx-auto px-4">
        <div className="w-full max-w-[1440px] 2xl:max-w-[1600px] mx-auto">
          <header className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4">
              <BookOpen className="w-4 h-4 text-primary" />
              <span className="text-sm text-primary font-medium">Research Library</span>
            </div>
            <h2
              id="related-articles-heading"
              className="text-3xl md:text-4xl font-display text-foreground mb-3"
            >
              {heading}
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Deep-dive guides, 2026 clinical updates, and protocol references curated for this peptide.
            </p>
          </header>

          <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <li key={post.slug}>
                <Link
                  to={`/blog/${post.slug}`}
                  className="group block h-full rounded-xl border border-border bg-card overflow-hidden hover:border-primary/50 transition-colors"
                  aria-label={`Read: ${post.seoTitle ?? post.title}`}
                  itemScope
                  itemType="https://schema.org/Article"
                >
                  <meta itemProp="headline" content={post.seoTitle ?? post.title} />
                  <meta itemProp="datePublished" content={post.publishedAt} />
                  <meta itemProp="author" content={post.author} />
                  <div className="aspect-[16/9] overflow-hidden bg-muted">
                    <img
                      src={post.image}
                      alt={post.title}
                      itemProp="image"
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-5">
                    <div className="flex items-center gap-3 text-xs text-muted-foreground mb-2">
                      <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                        {post.category}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {post.readTime}
                      </span>
                    </div>
                    <h3
                      className="font-display text-lg text-foreground mb-2 group-hover:text-primary transition-colors line-clamp-2"
                      itemProp="name"
                    >
                      {post.title}
                    </h3>
                    <p
                      className="text-sm text-muted-foreground mb-4 line-clamp-2"
                      itemProp="description"
                    >
                      {post.excerpt}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Calendar className="w-3 h-3" />
                        {formatPostDate(post.publishedAt)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-sm text-primary font-medium">
                        Read <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>

          <div className="text-center mt-10">
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-primary/30 text-primary hover:bg-primary/10 font-medium transition-colors"
            >
              <BookOpen className="w-4 h-4" />
              Browse All Research Articles
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
});

export default RelatedArticles;