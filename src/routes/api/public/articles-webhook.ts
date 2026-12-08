import { createFileRoute } from "@tanstack/react-router";

/**
 * Webhook receiver for the external article service (GrandRanker).
 * - GET/HEAD: health check, 200.
 * - POST: requires X-API-Key header equal to GRANDRANKER_SECRET.
 *   event_type "publish_articles": upsert data.articles into blog_posts keyed on external_id.
 *   event_type "unpublish_article": delete the row with data.id.
 * Only whitelisted blog_posts columns are written; extra payload fields are ignored.
 */

const ok = () => Response.json({ ok: true });

const unauthorized = () => Response.json({ error: "Unauthorized" }, { status: 401 });

function mapArticle(item: Record<string, unknown>) {
  const tags = Array.isArray(item.tags) ? (item.tags as unknown[]).map(String) : [];
  const readTime = typeof item.read_time === "string" ? item.read_time : "";
  const readingMinutes = parseInt(readTime, 10);
  const str = (v: unknown) => (typeof v === "string" && v.length > 0 ? v : null);
  return {
    external_id: String(item.id),
    title: str(item.title),
    slug: str(item.slug),
    content_html: str(item.content_html),
    content_markdown: str(item.content_markdown),
    meta_description: str(item.meta_description),
    hero_image_url: str(item.image_url),
    tags: tags.length ? tags.join(", ") : null,
    keywords: tags.length ? tags : null,
    faq_schema: (item.faqs as never) ?? null,
    language: str(item.language_code),
    reading_time: Number.isFinite(readingMinutes) ? readingMinutes : null,
    published_at: str(item.publish_date),
    status: "published",
    updated_at: new Date().toISOString(),
  };
}

export const Route = createFileRoute("/api/public/articles-webhook")({
  server: {
    handlers: {
      GET: async () => ok(),
      HEAD: async () => new Response(null, { status: 200 }),
      POST: async ({ request }) => {
        const secret = process.env.GRANDRANKER_SECRET;
        if (!secret || request.headers.get("X-API-Key") !== secret) {
          return unauthorized();
        }

        let body: { event_type?: string; data?: Record<string, unknown> };
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: "Invalid JSON" }, { status: 400 });
        }

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const data = body.data ?? {};

        if (body.event_type === "publish_articles") {
          const articles = Array.isArray(data.articles) ? data.articles : [];
          const rows = articles
            .filter((a): a is Record<string, unknown> => !!a && typeof a === "object" && a.id != null)
            .map(mapArticle);
          if (rows.length > 0) {
            const { error } = await supabaseAdmin
              .from("blog_posts")
              .upsert(rows as never, { onConflict: "external_id" });
            if (error) {
              return Response.json({ error: error.message }, { status: 500 });
            }
          }
          return ok();
        }

        if (body.event_type === "unpublish_article") {
          if (data.id != null) {
            const { error } = await supabaseAdmin
              .from("blog_posts")
              .delete()
              .eq("external_id", String(data.id));
            if (error) {
              return Response.json({ error: error.message }, { status: 500 });
            }
          }
          return ok();
        }

        return Response.json({ error: "Unknown event_type" }, { status: 400 });
      },
    },
  },
});
