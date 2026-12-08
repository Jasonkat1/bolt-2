import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { mentionsUnavailableCompound, isRetiredContentPath, availableEditorial } from "@/data/contentAvailability";

/** Hide an article only when its headline itself is about the unavailable compound (matches static posts). */
function isHiddenArticle(row: Record<string, unknown>): boolean {
  return mentionsUnavailableCompound(String(row.title ?? "")) || isRetiredContentPath(`/blog/${String(row.slug ?? "")}`);
}

/**
 * Reads webhook-sourced articles from the blog_posts table (publicly readable
 * via a narrow anon SELECT policy) and maps them to the shapes the blog UI uses.
 */

export interface DbBlogSummary {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  readTime: string;
  publishedAt: string;
  image: string;
}

export interface DbBlogPost extends DbBlogSummary {
  contentHtml: string | null;
  contentMarkdown: string | null;
  metaDescription: string | null;
  keywords: string[];
  author: string;
  /** Pre-serialized JSON-LD (FAQ schema) from the webhook payload, if any. */
  jsonLdSchema: string | null;
}

function getPublicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  const supabase = createClient(process.env["SUPABASE_URL"]!, key, {
    auth: { persistSession: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
          h.delete("Authorization");
        }
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
  return supabase;
}

// Only rows that came through the webhook have external_id set; static-site
// articles live in src/data, not in this table.
const WEBHOOK_FILTER = "external_id.not.is.null";

function toSummary(row: Record<string, unknown>): DbBlogSummary {
  const keywords = Array.isArray(row.keywords) ? (row.keywords as string[]) : [];
  return {
    id: String(row.external_id ?? row.id),
    slug: String(row.slug ?? ""),
    title: String(row.title ?? ""),
    excerpt: String(row.meta_description ?? ""),
    category: keywords[0] ?? "Peptide Research",
    readTime: row.reading_time ? `${row.reading_time} min read` : "5 min read",
    publishedAt: String(row.published_at ?? row.received_at ?? ""),
    image: String(row.hero_image_url ?? "/blog-images/blog-molecular.webp"),
  };
}

export const listDbBlogPosts = createServerFn({ method: "GET" }).handler(
  async (): Promise<DbBlogSummary[]> => {
    const supabase = getPublicClient();
    const { data, error } = await supabase
      .from("blog_posts")
      .select("id, external_id, slug, title, meta_description, keywords, reading_time, published_at, received_at, hero_image_url")
      .not("external_id", "is", null)
      .order("published_at", { ascending: false });
    if (error || !data) return [];
    return data
      .filter((row) => !isHiddenArticle(row as Record<string, unknown>))
      .map((r) => toSummary(availableEditorial(r as Record<string, unknown>)));
  }
);

export const getDbBlogPost = createServerFn({ method: "GET" })
  .inputValidator((slug: string) => slug)
  .handler(async ({ data: slug }): Promise<DbBlogPost | null> => {
    if (isRetiredContentPath(`/blog/${slug}`)) return null;
    const supabase = getPublicClient();
    const { data, error } = await supabase
      .from("blog_posts")
      .select("*")
      .eq("slug", slug)
      .not("external_id", "is", null)
      .maybeSingle();
    if (error || !data) return null;
    if (isHiddenArticle(data as Record<string, unknown>)) return null;
    // Keep the article; drop only sentences, FAQ items and tags about the unavailable compound.
    const row = availableEditorial(data as Record<string, unknown>);
    return {
      ...toSummary(row),
      contentHtml: (row.content_html as string) ?? null,
      contentMarkdown: (row.content_markdown as string) ?? null,
      metaDescription: (row.meta_description as string) ?? null,
      keywords: Array.isArray(row.keywords) ? (row.keywords as string[]) : [],
      author: "Amino Fuel Labs Research Team",
      jsonLdSchema: row.faq_schema ? JSON.stringify(row.faq_schema) : null,
    };
  });
