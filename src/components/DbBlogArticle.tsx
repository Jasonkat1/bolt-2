import { Link } from "@/lib/router-compat";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, ArrowLeft, User } from "lucide-react";
import { Helmet } from "@/lib/helmet-compat";
import { formatPostDate } from "@/lib/postDate";
import type { DbBlogPost } from "@/lib/dbBlogPosts";
import { filterXSS } from "xss";

/**
 * Renders an article that arrived via the external articles webhook
 * (stored in the blog_posts table). Content is trusted HTML from the
 * service, sanitized before rendering; markdown is the fallback.
 */
export function DbBlogArticle({ post }: { post: DbBlogPost }) {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      {post.jsonLdSchema ? (
        <Helmet>
          <script type="application/ld+json">{post.jsonLdSchema}</script>
        </Helmet>
      ) : null}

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
            {post.excerpt ? (
              <p className="text-xl text-white mb-8">{post.excerpt}</p>
            ) : null}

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
            </div>
          </div>
        </div>
      </section>

      {post.image ? (
        <section className="pb-12">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl">
              <img
                src={post.image}
                alt={post.title}
                className="w-full aspect-video object-cover rounded-xl"
                loading="eager"
              />
            </div>
          </div>
        </section>
      ) : null}

      <article className="pb-16">
        <div className="container mx-auto px-4">
          {post.contentHtml ? (
            <div
              className="max-w-3xl prose prose-invert prose-lg prose-headings:font-display prose-a:text-primary [&>h2]:mt-12 [&>h2]:mb-6 [&>h2]:text-white [&>h3]:mt-8 [&>h3]:mb-4 [&>h3]:text-white [&>p]:text-white [&>p]:leading-relaxed [&>ul]:text-white [&>ol]:text-white"
              dangerouslySetInnerHTML={{ __html: filterXSS(post.contentHtml) }}
            />
          ) : (
            <div className="max-w-3xl prose prose-invert prose-lg [&>p]:text-white whitespace-pre-wrap">
              {post.contentMarkdown}
            </div>
          )}
        </div>
      </article>

      <section className="pb-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl bg-card border border-border rounded-xl p-6">
            <h3 className="font-display text-lg mb-2">Research Use Only</h3>
            <p className="text-sm text-muted-foreground">
              The information in this article is provided for educational and research purposes only.
              All peptides sold by Amino Fuel Labs are for laboratory research use only and are not
              intended for human consumption. Always follow proper laboratory protocols and
              institutional guidelines when conducting research.
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default DbBlogArticle;
