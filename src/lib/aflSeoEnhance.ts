/**
 * Amino Fuel Labs — SEO head enhancement utility.
 *
 * Fills ABSENT head fields only. Existing titles, descriptions, canonicals,
 * robots directives and social tags are always preserved. This module is a
 * safety net layered on top of the existing builders (buildSeo / pageHead /
 * buildBuyRouteHead) — it never replaces them and never mutates its inputs.
 *
 * `changes` / `issues` are developer diagnostics only; they are never rendered.
 */

export const ORIGIN = "https://www.aminofuellabs.com";

const PRIVATE_PATH =
  /^\/(?:cart|checkout|account|profile|admin|auth|login|register|orders?|payment|api)(?:\/|$)/i;

type Tag = Record<string, unknown>;
export interface HeadLike {
  title?: string;
  meta?: Tag[];
  links?: Tag[];
  scripts?: unknown[];
  [key: string]: unknown;
}

export interface EnhanceContext {
  requestUrl?: string;
  canonicalUrl?: string;
  status?: number;
  indexable?: boolean;
  inventoryComplete?: boolean;
  inheritedHeads?: HeadLike[];
  pageTitle?: string;
  pageDescription?: string;
  xRobotsTag?: string;
  image?: { url?: string; alt?: string; width?: number; height?: number };
}

const hasText = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

const isObject = (value: unknown): value is Tag =>
  value !== null && typeof value === "object" && !Array.isArray(value);

const arr = <T,>(value: T[] | undefined): T[] => (Array.isArray(value) ? value : []);

const lower = (value: unknown) => String(value ?? "").toLowerCase();

function absoluteHttp(value: unknown): URL | null {
  if (!hasText(value)) return null;
  try {
    const url = new URL(value);
    return /^https?:$/.test(url.protocol) && !url.username && !url.password
      ? url
      : null;
  } catch {
    return null;
  }
}

const samePath = (a: string, b: string) =>
  a.replace(/\/$/, "") === b.replace(/\/$/, "");

/**
 * Mirror of the tags declared once in src/routes/__root.tsx. Passed as an
 * inherited head so the enhancer never re-adds a tag the root already emits.
 */
export const ROOT_INHERITED_HEAD: HeadLike = {
  meta: [
    { property: "og:site_name", content: "Amino Fuel Labs" },
    { property: "og:locale", content: "en_US" },
    { property: "og:logo", content: `${ORIGIN}/logo-google.png` },
    { name: "twitter:site", content: "@AminoFuelLabs" },
    { name: "twitter:creator", content: "@AminoFuelLabs" },
    { name: "twitter:domain", content: "aminofuellabs.com" },
  ],
};

export interface EnhanceResult {
  head: HeadLike;
  changes: string[];
  issues: string[];
}

export function enhanceSeoHead(
  currentHead: HeadLike = {},
  context: EnhanceContext = {},
): EnhanceResult {
  const changes: string[] = [];
  const issues: string[] = [];
  const unchanged = (): EnhanceResult => ({ head: currentHead, changes, issues });

  const request = absoluteHttp(context.requestUrl);
  const canonical = absoluteHttp(context.canonicalUrl);

  if (context.inventoryComplete !== true) {
    issues.push("Provide the complete existing head inventory before enabling additions.");
    return unchanged();
  }

  if (context.indexable !== true || context.status !== 200) return unchanged();

  if (
    !request ||
    !canonical ||
    canonical.origin !== ORIGIN ||
    canonical.hash ||
    !samePath(request.pathname, canonical.pathname) ||
    PRIVATE_PATH.test(request.pathname)
  ) {
    issues.push("Skipped: unresolved, private, or mismatched canonical route.");
    return unchanged();
  }

  const heads = [...arr(context.inheritedHeads), currentHead].filter(isObject) as HeadLike[];
  const meta = heads.flatMap((head) => arr(head.meta));
  const links = heads.flatMap((head) => arr(head.links));

  const robotText = [
    context.xRobotsTag,
    ...meta
      .filter((tag) => ["robots", "googlebot", "bingbot"].includes(lower(tag?.name)))
      .map((tag) => tag.content),
  ]
    .filter(hasText)
    .join(",");

  if (/(?:^|[\s,:])(?:noindex|none)(?:$|[\s,;])/i.test(robotText)) return unchanged();

  const additions: Tag[] = [];
  const linkAdditions: Tag[] = [];

  const matching = (key: string) =>
    [...meta, ...additions].filter(
      (tag) => isObject(tag) && (lower(tag.name) === key || lower(tag.property) === key),
    );

  const value = (key: string) =>
    matching(key)
      .map((tag) => tag.content)
      .filter(hasText)
      .at(-1);

  const addMeta = (key: string, content: unknown, property = false) => {
    if (!hasText(content)) return;
    const present = matching(key);
    if (present.length) {
      if (!present.some((tag) => hasText(tag.content))) {
        issues.push(`Empty existing ${key}; review its source.`);
      }
      return;
    }
    additions.push({ [property ? "property" : "name"]: key, content });
    changes.push(`Added missing ${key}`);
  };

  const titleTags = meta.filter((tag) => isObject(tag) && Object.hasOwn(tag, "title"));
  const topTitles = heads.filter((head) => Object.hasOwn(head, "title"));

  let title = [...topTitles, ...titleTags]
    .map((tag) => (tag as Tag).title)
    .filter(hasText)
    .at(-1);

  if (!titleTags.length && !topTitles.length && hasText(context.pageTitle)) {
    title = context.pageTitle;
    additions.push({ title });
    changes.push("Added missing title");
  } else if (!title) {
    issues.push("No usable title; supply a reviewed page title.");
  }

  addMeta("description", context.pageDescription);
  const description = value("description");

  const canonicals = links.filter((link) =>
    lower(link?.rel).split(/\s+/).includes("canonical"),
  );

  let socialUrl: string | undefined;

  if (!canonicals.length) {
    linkAdditions.push({ rel: "canonical", href: context.canonicalUrl });
    socialUrl = context.canonicalUrl;
    changes.push("Added missing canonical");
  } else if (canonicals.length === 1) {
    const existing = absoluteHttp(canonicals[0].href);
    if (
      existing &&
      existing.origin === ORIGIN &&
      samePath(existing.pathname, canonical.pathname) &&
      !existing.hash
    ) {
      socialUrl = existing.href;
    } else {
      issues.push("Existing canonical differs from the approved route; left unchanged.");
    }
  } else {
    issues.push("Multiple canonical tags in the supplied inventory; left unchanged.");
  }

  addMeta("og:title", title, true);
  addMeta("og:description", description, true);
  addMeta("og:url", socialUrl, true);
  addMeta("og:site_name", "Amino Fuel Labs", true);
  // Preserve an existing product/article type.
  addMeta("og:type", "website", true);

  const imageUrl = absoluteHttp(context.image?.url)?.href;
  addMeta("og:image", imageUrl, true);

  if (imageUrl && value("og:image") === imageUrl) {
    addMeta("og:image:alt", context.image?.alt, true);
  }

  addMeta("twitter:title", title);
  addMeta("twitter:description", description);
  addMeta("twitter:image", value("og:image"));

  if (value("twitter:image") === value("og:image")) {
    addMeta("twitter:image:alt", value("og:image:alt"));
  }

  const largeImage =
    !!imageUrl &&
    value("twitter:image") === imageUrl &&
    (context.image?.width ?? 0) >= 600 &&
    (context.image?.height ?? 0) >= 315;

  addMeta("twitter:card", largeImage ? "summary_large_image" : "summary");

  if (!changes.length) return unchanged();

  return {
    head: {
      ...currentHead,
      ...(additions.length ? { meta: [...arr(currentHead.meta), ...additions] } : {}),
      ...(linkAdditions.length
        ? { links: [...arr(currentHead.links), ...linkAdditions] }
        : {}),
    },
    changes,
    issues,
  };
}

/** Serialize an existing JSON-LD object safely for its script tag. */
export function serializeJsonLd(value: unknown): string {
  const json = JSON.stringify(value);
  if (json === undefined) {
    throw new TypeError("JSON-LD requires a JSON-serializable value.");
  }
  return json
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

/** Editorial keyword coverage check. Hints only — never auto-inserts text. */
export function auditKeywordCoverage({
  visibleMainText = "",
  compound = "",
  strengths = [],
  verifiedAliases = [],
  hasPublishedCoa = false,
}: {
  visibleMainText?: string;
  compound?: string;
  strengths?: string[];
  verifiedAliases?: string[];
  hasPublishedCoa?: boolean;
} = {}) {
  const normalize = (text: unknown) =>
    String(text)
      .normalize("NFKC")
      .toLowerCase()
      .replace(/[‐‑‒–—−]/g, "-")
      .replace(/\s+/g, " ")
      .trim();

  const text = normalize(visibleMainText);

  const contains = (phrase: string) => {
    const words = normalize(phrase).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(
      `(?:^|[^\\p{L}\\p{N}])${words}(?=$|[^\\p{L}\\p{N}])`,
      "u",
    ).test(text);
  };

  const candidates = [
    { topic: "Compound identity", terms: [compound] },
    ...arr(strengths)
      .filter(hasText)
      .map((size) => ({ topic: `Listed strength: ${size}`, terms: [size] })),
    ...arr(verifiedAliases)
      .filter(hasText)
      .map((alias) => ({ topic: `Verified synonym: ${alias}`, terms: [alias] })),
    {
      topic: "Research context",
      terms: [
        "laboratory research",
        "research peptide",
        "research compound",
        "research material",
      ],
    },
    ...(hasPublishedCoa
      ? [{ topic: "Certificate of analysis", terms: ["certificate of analysis", "COA"] }]
      : []),
  ];

  return candidates
    .filter((item) => item.terms.some(hasText))
    .map((item) => ({
      topic: item.topic,
      covered: item.terms.filter(hasText).some(contains),
    }));
}
