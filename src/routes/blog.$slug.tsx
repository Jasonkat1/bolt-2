import { safeImport } from "@/lib/safeImport";
import { createFileRoute, lazyRouteComponent, notFound, redirect } from "@tanstack/react-router";
import { pageHead } from "@/lib/staticRouteHead";
import NotFound from "@/pages/NotFound";
import { CANONICAL_REDIRECTS } from "@/data/canonicalRedirects";
import { isRetiredContentPath } from "@/data/contentAvailability";

// Legacy/alias blog URLs → canonical post slugs (single-hop 301)
const BLOG_ALIASES: Record<string, string> = {
  "mots-c-mitochondrial-peptide-research": "mots-c-benefits-mitochondrial-peptide",
  "kisspeptin-10-hpg-axis-reproductive-research-2026":
    "kisspeptin-benefits-master-regulator-reproductive-health-hormone",
  "5-amino-1mq-benefits-nnmt-inhibitor-fat-loss-longevity-research":
    "5-amino-1mq-benefits-nnmt-inhibitor-fat-loss-longevity",
};

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => {
    if (isRetiredContentPath(`/blog/${params.slug}`)) throw notFound();
    const consolidated = CANONICAL_REDIRECTS[`/blog/${params.slug}`];
    if (consolidated) {
      throw redirect({ href: consolidated, statusCode: 301 });
    }
    const canonical = BLOG_ALIASES[params.slug];
    if (canonical) {
      throw redirect({ to: "/blog/$slug", params: { slug: canonical }, statusCode: 301 });
    }
    const { getPostBySlug } = await import("@/data/blogPosts");
    let post = getPostBySlug(params.slug);
    // Webhook-sourced articles live in the blog_posts table, not static data.
    if (!post) {
      const { getDbBlogPost } = await import("@/lib/dbBlogPosts");
      const dbPost = (await getDbBlogPost({
        data: params.slug,
      })) as import("@/lib/dbBlogPosts").DbBlogPost | null;
      if (dbPost) {
        return {
          dbPost,
          slug: dbPost.slug,
          title: dbPost.title,
          seoTitle: dbPost.title,
          excerpt: dbPost.excerpt,
          metaDescription: dbPost.metaDescription ?? dbPost.excerpt,
          image: dbPost.image,
          category: dbPost.category,
          readTime: dbPost.readTime,
          publishedAt: dbPost.publishedAt,
          author: dbPost.author,
          keywords: dbPost.keywords,
          faqs: [],
        };
      }
    }
    // Unknown article slugs must return a real HTTP 404.
    if (!post) {
      throw notFound();
    }
    const { pickTargets } = await import("@/data/blogFaqTargets");
    const faqs = pickTargets(post.slug, post.keywords ?? [], post.title).flatMap(
      (t) => t.faqs
    );
    return { ...post, faqs };
  },
  head: ({ loaderData: post }) => {
    if (!post) {
      return pageHead({ title: "Article Not Found", noindex: true });
    }
    const BASE = "https://www.aminofuellabs.com";
    const url = `${BASE}/blog/${post.slug}`;
    const image = post.image?.startsWith("http") ? post.image : `${BASE}${post.image}`;
    const base = pageHead({
      title: post.seoTitle || post.title,
      description: post.metaDescription,
      canonical: `/blog/${post.slug}`,
      type: "article",
      image,
      imageAlt: post.title,
    });

    const graph: Record<string, unknown>[] = [
      {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: post.seoTitle || post.title,
        description: post.metaDescription,
        image: [image],
        articleSection: post.category,
        keywords: (post.keywords || []).join(", "),
        datePublished: post.publishedAt,
        dateModified: post.publishedAt,
        inLanguage: "en-US",
        author: {
          "@type": "Organization",
          name: post.author || "Amino Fuel Labs Research Team",
          url: BASE,
        },
        publisher: {
          "@type": "Organization",
          name: "Amino Fuel Labs",
          logo: { "@type": "ImageObject", url: `${BASE}/logo-google.png` },
        },
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: BASE },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${BASE}/blog` },
          { "@type": "ListItem", position: 3, name: post.title, item: url },
        ],
      },
    ];

    const faqs = post.faqs ?? [];
    if (faqs.length > 0) {
      graph.push({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqs.map((f: { q: string; a: string }) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      });
    }

    return {
      ...base,
      scripts: graph.map((entry) => ({
        type: "application/ld+json",
        children: JSON.stringify(entry),
      })),
    };
  },
  notFoundComponent: NotFound,
  component: lazyRouteComponent(() => safeImport(() => import("@/pages/BlogPost"))),
});
