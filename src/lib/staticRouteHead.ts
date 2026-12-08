/**
 * SSR head() builder for static/content routes.
 *
 * Mirrors the client-side <SEO> Helmet component so the initial server HTML
 * carries the same title, meta description, robots directive, canonical tag
 * and social tags that Helmet applies after hydration.
 */
import { buildSeo, SITE_URL } from "@/lib/buildSeo";
import { enhanceSeoHead, ROOT_INHERITED_HEAD } from "@/lib/aflSeoEnhance";

export const BASE_URL = SITE_URL;

const DEFAULT_TITLE =
  "Research Peptides | COA-Tested Peptides | Amino Fuel Labs";
const DEFAULT_DESCRIPTION =
  "Explore research peptides with lot-matched third-party Certificates of Analysis, HPLC purity documentation and U.S. fulfillment from Amino Fuel Labs.";
const DEFAULT_IMAGE = `${BASE_URL}/og-image.png`;
const DEFAULT_IMAGE_ALT = "Amino Fuel Labs lab-tested research peptides";

export interface PageHeadOptions {
  title?: string;
  description?: string;
  /** Site-relative canonical path, e.g. "/about". */
  canonical?: string;
  type?: "website" | "article" | "product";
  image?: string;
  imageAlt?: string;
  noindex?: boolean;
}

export function pageHead(opts: PageHeadOptions = {}) {
  const {
    title = DEFAULT_TITLE,
    description = DEFAULT_DESCRIPTION,
    canonical,
    type = "website",
    image = DEFAULT_IMAGE,
    imageAlt = DEFAULT_IMAGE_ALT,
    noindex = false,
  } = opts;

  const fullTitle =
    title === DEFAULT_TITLE || title.includes("Amino Fuel Labs")
      ? title
      : `${title} | Amino Fuel Labs`;

  const seo = buildSeo({
    title: fullTitle,
    description,
    path: canonical ?? "/",
    image,
    noindex,
    type,
  });

  const meta = [...seo.meta, { property: "og:image:alt", content: imageAlt }];
  const links = canonical ? seo.links : [];

  if (!canonical) return { meta, links };

  // Safety net: fills only fields that are absent from the inventory above
  // plus the root-level tags. In practice buildSeo already emits them all,
  // so this is a no-op guard against future omissions.
  const canonicalUrl = `${BASE_URL}${canonical}`;
  const { head } = enhanceSeoHead(
    { meta, links },
    {
      requestUrl: canonicalUrl,
      canonicalUrl,
      status: 200,
      indexable: !noindex,
      inventoryComplete: true,
      inheritedHeads: [ROOT_INHERITED_HEAD],
      pageTitle: fullTitle,
      pageDescription: description,
      image: { url: image, alt: imageAlt, width: 1200, height: 630 },
    },
  );

  return {
    meta: (head.meta ?? meta) as typeof meta,
    links: (head.links ?? links) as typeof links,
  };
}
