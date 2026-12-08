import { useParams, Link } from "@/lib/router-compat";
import { getRouteApi } from "@tanstack/react-router";
import { DbBlogArticle } from "@/components/DbBlogArticle";

const routeApi = getRouteApi("/blog/$slug");
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { getPostBySlug, getRelatedPosts } from "@/data/blogPosts";
import { Calendar, Clock, ArrowLeft, ArrowRight, Share2, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { BlogBuyLinks } from "@/components/BlogBuyLinks";
import { BlogSEOBoost } from "@/components/BlogSEOBoost";
import { BlogComments } from "@/components/BlogComments";
import NotFound from "@/pages/NotFound";
import InternalLinkHub from "@/components/seo/InternalLinkHub";
import { defaultUrlTransform } from "react-markdown";
import { canonicalProductHref } from "@/utils/canonicalProductHref";

// Article text still contains /buy/<product> links; point catalog products at
// their canonical /peptides/ page. Editorial-only /buy/ guides are left as is.
const toCanonicalProductUrl = (url: string) => defaultUrlTransform(canonicalProductHref(url));
import { formatPostDate } from "@/lib/postDate";

const BASE_URL = 'https://www.aminofuellabs.com';

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();
  const loaderData = routeApi.useLoaderData();
  const dbPost = loaderData && "dbPost" in loaderData ? loaderData.dbPost : null;
  const post = slug ? getPostBySlug(slug) : undefined;
  const relatedPosts = slug ? getRelatedPosts(slug) : [];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (dbPost) {
    return <DbBlogArticle post={dbPost} />;
  }

  if (!post) {
    return <NotFound />;
  }

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({
        title: post.title,
        text: post.excerpt,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero */}
      <section className="pt-32 pb-8">
        <div className="container mx-auto px-4">
          <Link 
            to="/blog" 
            className="inline-flex items-center gap-2 text-white hover:text-primary transition-colors mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Blog
          </Link>

          <div className="max-w-4xl">
            <Badge variant="outline" className="mb-4">
              {post.category}
            </Badge>
            <h1 className="font-display text-3xl md:text-5xl mb-6 leading-tight">
              {post.title}
            </h1>
            <p className="text-xl text-white mb-8">
              {post.excerpt}
            </p>
            
            <div className="flex flex-wrap items-center gap-6 text-sm text-white">
              <span className="flex items-center gap-2">
                <User className="w-4 h-4" />
                {post.author}
              </span>
              <span className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                {formatPostDate(post.publishedAt, { long: true })}
              </span>
              <span className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                {post.readTime}
              </span>
              <Button variant="ghost" size="sm" onClick={handleShare} className="ml-auto">
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Image */}
      <section className="pb-12">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl">
            <img 
              src={post.image} 
              alt={post.title}
              className="w-full aspect-video object-cover rounded-xl"
              loading="eager"
              {...({ fetchPriority: "high" } as any)}
            />
          </div>
        </div>
      </section>

      {/* Content */}
      <article className="pb-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl prose prose-invert prose-lg prose-headings:font-display prose-headings:tracking-wide prose-h2:text-2xl prose-h3:text-xl prose-a:text-primary prose-strong:text-white [&>h2]:mt-12 [&>h2]:mb-6 [&>h2]:text-white [&>h3]:mt-8 [&>h3]:mb-4 [&>h3]:text-white [&>p]:text-white [&>p]:leading-relaxed [&>ul]:text-white [&>ol]:text-white [&>table]:w-full [&>table]:border-collapse [&_th]:bg-muted [&_th]:p-3 [&_th]:text-left [&_th]:border [&_th]:border-border [&_td]:p-3 [&_td]:border [&_td]:border-border">
            <ReactMarkdown remarkPlugins={[remarkGfm]} urlTransform={toCanonicalProductUrl}>
              {post.content}
            </ReactMarkdown>
          </div>
        </div>
      </article>

      {/* Catalog-derived links to products relevant to this article */}
      <BlogBuyLinks
        postSlug={post.slug}
        postKeywords={post.keywords}
        postTitle={post.title}
      />

      {/* People-Also-Ask FAQ + MedicalWebPage schema for priority peptides */}
      <BlogSEOBoost
        postSlug={post.slug}
        postTitle={post.title}
        postKeywords={post.keywords}
      />

      {/* Research Disclaimer */}
      <section className="pb-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl bg-card border border-border rounded-xl p-6">
            <h2 className="font-display text-lg mb-2">Research Use Only</h2>
            <p className="text-sm text-muted-foreground">
              The information in this article is provided for educational and research purposes only. 
              All peptides sold by Amino Fuel Labs are for laboratory research use only and are not 
              intended for human consumption. Always follow proper laboratory protocols and 
              institutional guidelines when conducting research.
            </p>
          </div>
        </div>
      </section>

      {/* Comments */}
      <BlogComments postSlug={post.slug} />

      {/* Related Posts */}
      <section className="pb-24 border-t border-border pt-16">
        <div className="container mx-auto px-4">
          <h2 className="font-display text-2xl mb-8">More Articles</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {relatedPosts.slice(0, 6).map((relatedPost) => (
              <Link 
                key={relatedPost.id + relatedPost.slug}
                to={`/blog/${relatedPost.slug}`}
                className="group bg-card border border-border rounded-xl overflow-hidden hover:border-primary/50 transition-all duration-300"
              >
                <div className="aspect-video overflow-hidden">
                  <img 
                    src={relatedPost.image} 
                    alt={relatedPost.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div className="p-5">
                  <Badge variant="outline" className="mb-3 text-xs">
                    {relatedPost.category}
                  </Badge>
                  <h3 className="font-display text-lg mb-2 group-hover:text-primary transition-colors line-clamp-2">
                    {relatedPost.title}
                  </h3>
                  <span className="text-sm text-muted-foreground flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {relatedPost.readTime}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-gradient-to-r from-neon-cyan/10 via-transparent to-neon-green/10 border-t border-border">
        <div className="container mx-auto px-4 text-center">
          <h2 className="font-display text-3xl mb-4">Explore Our Research Peptides</h2>
          <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
            Browse our catalog of 99%+ purity peptides with verified COA documentation.
          </p>
          <Link 
            to="/#products"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-neon-cyan to-neon-green text-background font-semibold px-8 py-3 rounded-lg hover:opacity-90 transition-opacity"
          >
            Shop Now <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <div className="pb-16">
        <InternalLinkHub currentSlug="" />
      </div>

      <Footer />
    </div>
  );
};

export default BlogPost;