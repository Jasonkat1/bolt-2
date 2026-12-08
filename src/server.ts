import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { CANONICAL_REDIRECTS } from "./data/canonicalRedirects";
import { resolveProductRedirect } from "./data/productRedirects";
import { renderErrorPage } from "./lib/error-page";
import { PRERENDER_PATHS } from "./data/prerenderPaths";
import { MULTI_VARIANT_BUY_PATHS } from "./data/multiVariantBuyPaths";
import { isRetiredContentPath } from "./data/contentAvailability";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

const CANONICAL_HOST = "www.aminofuellabs.com";
const STATIC_ASSET_RE =
  /\.(js|mjs|css|webp|avif|png|jpe?g|gif|svg|ico|woff2?|ttf)$/i;

const PRIVATE_PAGE_RE =
  /^\/(cart|checkout|profile|auth|account|login|order-confirmation|thank-you)(\/|$)/;

/**
 * Permanent redirect for apex / http traffic to the canonical https://www
 * origin, combined with the existing public redirect mappings so a legacy URL
 * on the apex or over http reaches its final destination in a single hop.
 * Query parameters are preserved; submissions and private paths never redirect.
 */
export function canonicalRedirect(request: Request): Response | undefined {
  let url: URL;
  try {
    url = new URL(request.url);
  } catch {
    return undefined;
  }
  const host = request.headers.get("host") ?? url.host;
  const proto =
    request.headers.get("x-forwarded-proto") ?? url.protocol.replace(":", "");
  const isCanonicalHost = host === CANONICAL_HOST;
  const isHttps = proto === "https";
  // Only enforce on the production domain; preview/sandbox hosts pass through.
  const isProdDomain =
    host === "aminofuellabs.com" || host === CANONICAL_HOST;
  if (!isProdDomain) return undefined;

  const mayRedirectPage =
    (request.method === "GET" || request.method === "HEAD") &&
    !PRIVATE_PAGE_RE.test(url.pathname) &&
    !url.pathname.startsWith("/admin");
  const cleanPath = url.pathname.replace(/\/+$/, "") || "/";
  const targetPath = mayRedirectPage
    ? resolveProductRedirect(url.pathname) ?? CANONICAL_REDIRECTS[cleanPath]
    : undefined;
  if (isCanonicalHost && isHttps && !targetPath) return undefined;

  url.protocol = "https:";
  url.host = CANONICAL_HOST;
  if (targetPath) url.pathname = targetPath;
  return new Response(null, {
    status: 301,
    headers: { location: url.toString(), "cache-control": "public, max-age=3600" },
  });
}

function shouldExposeServerTiming(request: Request, response: Response): boolean {
  const pathname = new URL(request.url).pathname;
  if (request.method !== "GET" && request.method !== "HEAD") return false;
  if (PRIVATE_PAGE_RE.test(pathname) || pathname.startsWith("/admin") || pathname.startsWith("/api/")) return false;
  const contentType = response.headers.get("content-type") ?? "";
  return contentType.includes("text/html") || contentType.includes("xml");
}

function withServerTiming(
  request: Request,
  response: Response,
  entryMs: number,
  ssrMs: number,
  responseMs: number,
): Response {
  if (!shouldExposeServerTiming(request, response)) return response;
  const headers = new Headers(response.headers);
  headers.set(
    "server-timing",
    `entry;dur=${entryMs.toFixed(1)}, ssr;dur=${ssrMs.toFixed(1)}, response;dur=${responseMs.toFixed(1)}`,
  );
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

/** Permanent redirect for trailing-slash URLs to their canonical slashless form. */
function trailingSlashRedirect(request: Request): Response | undefined {
  const url = new URL(request.url);
  if (url.pathname.length > 1 && url.pathname.endsWith("/")) {
    const stripped = url.pathname.replace(/\/+$/, "") || "/";
    // One hop only: if the slashless path itself permanently redirects,
    // point directly at its final destination.
    url.pathname = resolveProductRedirect(stripped) ?? CANONICAL_REDIRECTS[stripped] ?? stripped;
    return new Response(null, {
      status: 301,
      headers: { location: url.toString(), "cache-control": "public, max-age=86400" },
    });
  }
  return undefined;
}

/** Public, indexable SEO pages that are safe to cache on the shared CDN. */
const PUBLIC_SEO_PAGE_RE =
  /^\/($|research-peptides-for-sale$|research-products$|buy\/|learn(\/|$)|blog(\/|$)|coa(\/|$)|lab-reports$|quality-testing$|research-peptides\/|peptide-info$|reconstitution-guide$|faq$|about$|press$|partners(\/|$)|editorial-policy$|contact$|terms$|disclaimer$|privacy-policy$|refund-policy$|wholesale$)/;

/** Paths whose HTML is rendered at build time — safe to hold longer at the edge. */
const PRERENDERED_PATHS = new Set(PRERENDER_PATHS);

function withCacheHeaders(request: Request, response: Response): Response {
  const pathname = new URL(request.url).pathname;
  const contentType = response.headers.get("content-type") ?? "";
  const isHtml = response.status === 200 && contentType.includes("text/html");
  const noQuery = !request.url.includes("?");
  let value: string | undefined;
  let cdnValue: string | undefined;
  if (response.status === 200 && STATIC_ASSET_RE.test(pathname)) {
    value = "public, max-age=31536000, immutable";
  } else if (PRIVATE_PAGE_RE.test(pathname) || pathname.startsWith("/admin")) {
    // Private/user pages are noindex and must never be cached.
    value = "no-store";
  } else if (
    isHtml &&
    noQuery &&
    PRERENDERED_PATHS.has(pathname) &&
    !MULTI_VARIANT_BUY_PATHS.has(pathname)
  ) {
    // Prerendered, visitor-independent HTML: hold it at the edge for an hour and
    // serve stale while revalidating in the background for a week.
    value = "public, max-age=0, s-maxage=3600, stale-while-revalidate=604800";
    cdnValue = "public, max-age=3600, stale-while-revalidate=604800";
  } else if (isHtml && noQuery && PUBLIC_SEO_PAGE_RE.test(pathname)) {
    // Public SEO pages: revalidate in the browser, short shared-cache window,
    // long stale-while-revalidate so pages refresh in the background.
    value = "public, max-age=0, s-maxage=300, stale-while-revalidate=86400";
    cdnValue = "public, max-age=300, stale-while-revalidate=86400";
  } else if (response.headers.has("cache-control")) {
    return response;
  } else if (isHtml) {
    // Other anonymous pages (no personalization): same short shared-cache window.
    value = "public, max-age=0, s-maxage=300, stale-while-revalidate=86400";
  }
  if (!value) return response;
  const headers = new Headers(response.headers);
  headers.set("cache-control", value);
  if (cdnValue) headers.set("cdn-cache-control", cdnValue);
  if (value === "no-store") headers.set("vary", "cookie");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}


/**
 * App-level permanent redirects (legacy product/alias URLs) carry the original
 * query string (utm_*, gclid, etc.) onto the destination when it has none.
 */
function preserveRedirectQuery(request: Request, response: Response): Response {
  if (response.status !== 301 && response.status !== 308) return response;
  const search = new URL(request.url).search;
  const location = response.headers.get("location");
  if (!search || !location || location.includes("?")) return response;
  const headers = new Headers(response.headers);
  headers.set("location", location + search);
  return new Response(response.body, { status: response.status, headers });
}

/**
 * Exact-path 301s for two removed blog articles whose successors were
 * approved in the 2026-09-21 URL audit records (same topic and format).
 */
const LEGACY_ARTICLE_REDIRECTS: Record<string, string> = {
  "/blog/retatrutide-triple-agonist-research-guide": "/retatrutide-research-guide",
};

function legacyArticleRedirect(request: Request): Response | undefined {
  if (request.method !== "GET" && request.method !== "HEAD") return undefined;
  const url = new URL(request.url);
  const dest = LEGACY_ARTICLE_REDIRECTS[url.pathname.replace(/\/+$/, "").toLowerCase()];
  if (!dest) return undefined;
  return new Response(null, { status: 301, headers: { location: dest + url.search } });
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      if ((request.method === "GET" || request.method === "HEAD") && isRetiredContentPath(new URL(request.url).pathname)) {
        return new Response(request.method === "HEAD" ? null : '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Page Removed | Amino Fuel Labs</title><meta name="description" content="This information is no longer available from Amino Fuel Labs."></head><body><main><h1>Page no longer available</h1><a href="/research-peptides-for-sale">Browse research peptides</a></main></body></html>', {
          status: 410,
          headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex", "cache-control": "no-store" },
        });
      }
      const canonical = canonicalRedirect(request);
      if (canonical) return canonical;
      const trailing = trailingSlashRedirect(request);
      if (trailing) return trailing;
      const legacy = legacyArticleRedirect(request);
      if (legacy) return legacy;
      // The literal "/$" path is a malformed URL; the router would treat "$"
      // as a splat and redirect to "/". Serve the real not-found page (404).
      const reqUrl = new URL(request.url);
      if (reqUrl.pathname === "/$" || reqUrl.pathname.toLowerCase() === "/%24") {
        reqUrl.pathname = "/__malformed-url-not-found";
        request = new Request(reqUrl.toString(), request);
      }
      const entryStarted = performance.now();
      const handler = await getServerEntry();
      const entryMs = performance.now() - entryStarted;
      const ssrStarted = performance.now();
      const response = preserveRedirectQuery(request, await handler.fetch(request, env, ctx));
      const ssrMs = performance.now() - ssrStarted;
      const responseStarted = performance.now();
      const normalized = await normalizeCatastrophicSsrResponse(response);
      const cached = withCacheHeaders(request, normalized);
      const responseMs = performance.now() - responseStarted;
      return withServerTiming(request, cached, entryMs, ssrMs, responseMs);
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};
