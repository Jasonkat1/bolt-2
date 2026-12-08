/**
 * Imperative route-level SEO setter.
 * - Removes any existing <link rel="canonical"> before appending exactly one.
 * - Upserts title, description, robots, and OG/Twitter title+description+url.
 *
 * Used alongside <Helmet> (Helmet dedupes <meta> by name/property but does
 * NOT dedupe <link rel="canonical">). Calling this on route change guarantees
 * one canonical, one description, and route-specific OG tags at all times.
 */
export function setRouteSEO({
  title,
  description,
  canonical,
  robots = "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
}: {
  title?: string;
  description?: string;
  canonical: string;
  robots?: string;
}) {
  if (typeof document === "undefined") return;

  if (title) document.title = title;

  const upsertMeta = (selector: string, attrs: Record<string, string>) => {
    let tag = document.head.querySelector(selector) as HTMLMetaElement | null;
    if (!tag) {
      tag = document.createElement("meta");
      document.head.appendChild(tag);
    }
    Object.entries(attrs).forEach(([k, v]) => tag!.setAttribute(k, v));
  };

  // Remove ALL existing canonicals then add exactly one.
  document.head
    .querySelectorAll('link[rel="canonical"]')
    .forEach((tag) => tag.remove());
  const canonicalTag = document.createElement("link");
  canonicalTag.setAttribute("rel", "canonical");
  canonicalTag.setAttribute("href", canonical);
  document.head.appendChild(canonicalTag);

  if (description) {
    upsertMeta('meta[name="description"]', { name: "description", content: description });
    upsertMeta('meta[property="og:description"]', { property: "og:description", content: description });
    upsertMeta('meta[name="twitter:description"]', { name: "twitter:description", content: description });
  }

  upsertMeta('meta[name="robots"]', { name: "robots", content: robots });

  if (title) {
    upsertMeta('meta[property="og:title"]', { property: "og:title", content: title });
    upsertMeta('meta[name="twitter:title"]', { name: "twitter:title", content: title });
  }

  upsertMeta('meta[property="og:url"]', { property: "og:url", content: canonical });
}