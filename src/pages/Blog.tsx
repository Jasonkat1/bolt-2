import { useMemo, useState } from "react";
import { Link } from "@/lib/router-compat";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
// Lightweight generated index (titles/excerpts only) — keeps the ~500 KB of
// article bodies out of the /blog listing bundle.
import blogIndex from "@/data/generated/blog-index.json";
import { Calendar, Clock, ArrowRight, BookOpen, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { formatPostDate, postDateSortKey } from "@/lib/postDate";
import { getRouteApi } from "@tanstack/react-router";

const blogRouteApi = getRouteApi("/blog/");

interface BlogSummary {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  readTime: string;
  publishedAt: string;
  image: string;
}

const blogPosts = blogIndex.posts as BlogSummary[];

const PAGE_SIZE = 12;

const sortedPosts = [...blogPosts].sort(
  (a, b) => postDateSortKey(b.publishedAt) - postDateSortKey(a.publishedAt)
);

const BASE_URL = 'https://www.aminofuellabs.com';

const CORNERSTONE_SLUG = "foxo4-dri-peptide-research-cellular-senescence";

const featuredPost =
  sortedPosts.find((p) => p.slug === CORNERSTONE_SLUG) ?? sortedPosts[0];

const otherPosts = sortedPosts.filter((p) => p.slug !== featuredPost.slug);

const CATEGORY_ORDER = [
  "Peptide Science",
  "Analytical Testing & COAs",
  "Laboratory Handling & Storage",
  "Compound Classes",
  "Compound Monographs",
  "Research Standards & Safety",
  "Metabolic Research",
  "Recovery & Tissue Repair",
  "Research Comparisons",
  "Cellular & Mitochondrial Biology",
  "Neuroscience Research",
  "Compound Research",
  "Peptide Research",
  "Company",
];

const presentCategories = Array.from(new Set(sortedPosts.map((p) => p.category)));
const categories = [
  ...CATEGORY_ORDER.filter((c) => presentCategories.includes(c)),
  ...presentCategories.filter((c) => !CATEGORY_ORDER.includes(c)),
];

const START_HERE = [
  { slug: "what-are-research-peptides", label: "What Are Research Peptides?" },
  { slug: "hplc-vs-mass-spectrometry-peptide-testing", label: "HPLC vs Mass Spectrometry" },
  { slug: "how-to-read-peptide-research-studies", label: "How to Read Scientific Evidence" },
].filter((item) => blogPosts.some((p) => p.slug === item.slug));

// Display dates come from the same helper as the schema dates, so the visible
// day always matches datePublished.
const formatDate = (value: string, long = false) =>
  formatPostDate(value, { long, year: long });

// CollectionPage + BreadcrumbList JSON-LD for blog index
const blogJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'CollectionPage',
      '@id': `${BASE_URL}/blog`,
      'name': 'Peptide Research Blog | Amino Fuel Labs',
      'description': 'Peptide science, analytical testing, laboratory handling and evidence-literacy references for research teams.',
      'url': `${BASE_URL}/blog`,
      'isPartOf': { '@id': BASE_URL },
      'publisher': {
        '@type': 'Organization',
        'name': 'Amino Fuel Labs',
        'logo': { '@type': 'ImageObject', 'url': `${BASE_URL}/logo-google.png` }
      },
      'mainEntity': {
        '@type': 'ItemList',
        'numberOfItems': sortedPosts.length,
        'itemListElement': sortedPosts.map((post, i) => ({
          '@type': 'ListItem',
          'position': i + 1,
          'url': `${BASE_URL}/blog/${post.slug}`,
          'name': post.title
        }))
      }
    },
    {
      '@type': 'BreadcrumbList',
      'itemListElement': [
        { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': BASE_URL },
        { '@type': 'ListItem', 'position': 2, 'name': 'Blog', 'item': `${BASE_URL}/blog` }
      ]
    }
  ]
};

const Blog = () => {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [page, setPage] = useState(1);
  const { dbPosts } = blogRouteApi.useLoaderData();

  // Webhook-sourced articles (blog_posts table) merged with the static list,
  // newest first; static entries win if a slug ever collides.
  const allPosts = useMemo(() => {
    const staticSlugs = new Set(blogPosts.map((p) => p.slug));
    const merged = [
      ...blogPosts,
      ...dbPosts.filter((p) => !staticSlugs.has(p.slug)),
    ];
    return merged.sort(
      (a, b) => postDateSortKey(b.publishedAt) - postDateSortKey(a.publishedAt)
    );
  }, [dbPosts]);

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allPosts.filter((post) => {
      const categoryMatch =
        activeCategory === "All" || post.category === activeCategory;
      if (!categoryMatch) return false;
      if (!q) return true;
      const haystack = [post.title, post.excerpt, post.category]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [query, activeCategory, allPosts]);

  // Only render a page of cards at a time so the listing stays light.
  const visiblePosts = useMemo(
    () => filteredPosts.slice(0, page * PAGE_SIZE),
    [filteredPosts, page]
  );
  const hasMore = visiblePosts.length < filteredPosts.length;

  return (
    <div className="min-h-screen bg-background">
      <SEO 
        title="Peptide Research Blog & Scientific Guides"
        description="Peptide science, analytical testing and COA literacy, laboratory handling and research-evidence guides from the Amino Fuel Labs research team."
        canonical="/blog"
        keywords={[
          'peptide research blog', 'peptide science', 'certificate of analysis', 'HPLC peptide purity',
          'mass spectrometry peptide identity', 'peptide stability', 'research peptides', 'peptide evidence'
        ]}
        jsonLd={blogJsonLd}
      />
      <Header />
      
      {/* Hero Section - LCP optimized */}
      <section className="pt-32 pb-10 relative overflow-hidden">
        <div className="absolute inset-0 afl-cv-blog-hero bg-gradient-to-br from-neon-cyan/5 via-transparent to-neon-green/5" />
        <div className="container mx-auto px-4 relative">
          <div className="text-center max-w-3xl mx-auto">
            <Badge variant="outline" className="mb-4 border-primary/50 text-primary">
              <BookOpen className="w-3 h-3 mr-1" />
              Research Hub
            </Badge>
            <h1 
              className="font-display text-4xl md:text-6xl mb-4 bg-gradient-to-r from-neon-cyan via-white to-neon-green bg-clip-text text-transparent afl-cv-blog-title"
            >
              PEPTIDE RESEARCH BLOG
            </h1>
            <p className="text-base md:text-lg text-white max-w-2xl mx-auto leading-relaxed">
              Reference articles on peptide chemistry, analytical testing and certificates of analysis,
              laboratory handling, and how to read scientific evidence — written for research teams.
            </p>
            <p className="mt-4 text-sm text-muted-foreground max-w-2xl mx-auto">
              Research use only. These articles are educational and are not medical advice.
            </p>
          </div>
        </div>
      </section>

      {/* Start Here */}
      {START_HERE.length > 0 && (
        <section className="pb-10">
          <div className="container mx-auto px-4">
            <div className="rounded-2xl border border-border bg-card/60 p-6">
              <h2 className="font-display text-xl mb-4">Start Here</h2>
              <ul className="grid sm:grid-cols-2 gap-3">
                {START_HERE.map((item) => (
                  <li key={item.slug}>
                    <Link
                      to={`/blog/${item.slug}`}
                      className="inline-flex items-center gap-2 text-primary hover:underline"
                    >
                      <ArrowRight className="w-4 h-4 shrink-0" />
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* Featured Post */}
      <section className="pb-12">
        <div className="container mx-auto px-4">
          <Link 
            to={`/blog/${featuredPost.slug}`}
            className="group block bg-card text-card-foreground border border-border rounded-2xl overflow-hidden hover:border-primary/50 transition-all duration-300 relative z-10"
          >
            <div className="grid md:grid-cols-2 gap-0">
              <div className="aspect-video md:aspect-auto">
                <img 
                  src={featuredPost.image} 
                  alt={featuredPost.title}
                  width={800}
                  height={450}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="eager"
                  decoding="sync"
                  {...({ fetchPriority: "high" } as any)}
                />
              </div>
              <div className="p-8 flex flex-col justify-center">
                <span className="w-fit">
                  <Badge className="mb-4 bg-primary/20 text-primary border-0">
                    Featured
                  </Badge>
                </span>
                <h2 className="font-display text-2xl md:text-3xl mb-4 group-hover:text-primary transition-colors">
                  {featuredPost.title}
                </h2>
                <p className="text-muted-foreground mb-6 line-clamp-3">
                  {featuredPost.excerpt}
                </p>
                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-6">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {formatDate(featuredPost.publishedAt, true)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {featuredPost.readTime}
                  </span>
                </div>
                <span className="inline-flex items-center gap-2 text-primary font-medium group-hover:gap-3 transition-all">
                  Read Article <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </div>
          </Link>
        </div>
      </section>

      {/* Search + Filters + Grid */}
      <section className="pb-24">
        <div className="container mx-auto px-4">
          <div className="flex flex-col gap-4 mb-8">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="search"
                value={query}
                onChange={(e) => { setQuery(e.target.value); setPage(1); }}
                placeholder="Search articles by topic, compound, or method"
                aria-label="Search articles"
                className="pl-9"
              />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1" role="group" aria-label="Filter articles by category">
              {["All", ...categories].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => { setActiveCategory(cat); setPage(1); }}
                  aria-pressed={activeCategory === cat}
                  className={`whitespace-nowrap rounded-full border px-4 py-1.5 text-sm transition-colors ${
                    activeCategory === cat
                      ? "border-primary bg-primary/15 text-primary"
                      : "border-border text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <h2 className="font-display text-2xl mb-8">Latest Articles</h2>

          {visiblePosts.length === 0 ? (
            <p className="text-muted-foreground" role="status">
              No articles match that search yet. Try a different term or select “All”.
            </p>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {visiblePosts.map((post) => (
                <Link 
                  key={post.id}
                  to={`/blog/${post.slug}`}
                  className="group bg-card text-card-foreground border border-border rounded-xl overflow-hidden hover:border-primary/50 transition-all duration-300 relative z-10"
                >
                  <div className="aspect-video overflow-hidden">
                    <img 
                      src={post.image} 
                      alt={post.title}
                      width={640}
                      height={360}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div className="p-6">
                    <span className="inline-block">
                      <Badge variant="outline" className="mb-3 text-xs">
                        {post.category}
                      </Badge>
                    </span>
                    <h3 className="font-display text-xl mb-3 group-hover:text-primary transition-colors line-clamp-2">
                      {post.title}
                    </h3>
                    <p className="text-base text-muted-foreground mb-4 line-clamp-2 leading-relaxed">
                      {post.excerpt}
                    </p>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {formatDate(post.publishedAt)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {post.readTime}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {hasMore && (
            <div className="flex justify-center mt-10">
              <button
                type="button"
                onClick={() => setPage((p) => p + 1)}
                className="inline-flex items-center gap-2 border border-border px-8 py-3 rounded-lg hover:border-primary/50 transition-colors"
              >
                Load more articles
              </button>
            </div>
          )}

          {/* Plain links to articles not yet shown as cards, so every article
              is reachable from the blog index in the initial HTML. */}
          {hasMore && (
            <nav aria-label="More articles" className="mt-12">
              <h2 className="font-display text-xl mb-4">More Articles</h2>
              <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2">
                {filteredPosts.slice(visiblePosts.length).map((post) => (
                  <li key={post.id}>
                    <Link
                      to={`/blog/${post.slug}`}
                      className="text-sm text-muted-foreground hover:text-primary hover:underline"
                    >
                      {post.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-neon-cyan/10 via-transparent to-neon-green/10 border-y border-border">
        <div className="container mx-auto px-4 text-center">
          <h2 className="font-display text-3xl mb-4">Reviewing Materials for a Study?</h2>
          <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
            Browse available research materials and current lot documentation.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link 
              to="/research-peptides-for-sale"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-neon-cyan to-neon-green text-background font-semibold px-8 py-3 rounded-lg hover:opacity-90 transition-opacity"
            >
              Research Materials <ArrowRight className="w-4 h-4" />
            </Link>
            <Link 
              to="/lab-reports"
              className="inline-flex items-center gap-2 border border-border px-8 py-3 rounded-lg hover:border-primary/50 transition-colors"
            >
              Lab Reports
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Blog;
