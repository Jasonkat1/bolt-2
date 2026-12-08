/**
 * Single source of truth for page SEO tags.
 *
 * Every canonical URL, robots directive and social tag on the site is built
 * here so there is exactly one canonical per page, always on the www origin.
 */
export const SITE_URL = "https://www.aminofuellabs.com";

export interface BuildSeoOptions {
  title: string;
  description: string;
  /** Site-relative path, e.g. "/about". */
  path?: string;
  /** Site-relative image path or absolute URL. */
  image?: string;
  noindex?: boolean;
  /** og:type override — "website" by default. */
  type?: "website" | "article" | "product";
}

export function buildSeo({
  title,
  description,
  path = "/",
  image = "/og-image.png",
  noindex = false,
  type = "website",
}: BuildSeoOptions) {
  const canonical = path.startsWith("http")
    ? path
    : `${SITE_URL}${path === "/" ? "/" : path}`;
  const imageUrl = /^https?:\/\//i.test(image) ? image : `${SITE_URL}${image}`;

  return {
    title,
    meta: [
      { title },
      { name: "description", content: description },
      {
        name: "robots",
        content: noindex
          ? "noindex,nofollow"
          : "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1",
      },
      {
        name: "googlebot",
        content: noindex ? "noindex,nofollow" : "index,follow",
      },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: canonical },
      { property: "og:type", content: type },
      { property: "og:site_name", content: "Amino Fuel Labs" },
      { property: "og:locale", content: "en_US" },
      { property: "og:image", content: imageUrl },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@AminoFuelLabs" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: imageUrl },
    ],
    // Self-referencing language alternates. The site is English-only, so both
    // "en" and "x-default" point at this page's own canonical URL — never the
    // homepage, which would tell crawlers every page is an alternate of "/".
    links: [
      { rel: "canonical", href: canonical },
      { rel: "alternate", hrefLang: "en", href: canonical },
      { rel: "alternate", hrefLang: "x-default", href: canonical },
    ],
  };
}
