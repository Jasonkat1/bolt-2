#!/usr/bin/env node
/**
 * Production SEO audit.
 *
 * Crawls public/sitemap.xml against a running origin and fails the run when a
 * structural SEO rule is violated. Usage:
 *   bun run audit:seo                       # audits http://localhost:8080
 *   AUDIT_ORIGIN=https://www.aminofuellabs.com bun run audit:seo
 */
import fs from "node:fs";
import path from "node:path";

const ORIGIN = (process.env.AUDIT_ORIGIN || "http://localhost:8080").replace(/\/$/, "");
const CANONICAL_ORIGIN = "https://www.aminofuellabs.com";
const LIMIT = Number(process.env.AUDIT_LIMIT || 0); // 0 = all
const PRIVATE_PATHS = [
  "/cart",
  "/checkout",
  "/account",
  "/profile",
  "/auth",
  "/login",
  "/orders",
  "/admin",
];
const PLACEHOLDERS = [
  /(?<![\d.])0%\s*purity/i,
  /(?<![\d.])0\s*researchers/i,
  /lorem ipsum/i,
  /TODO:/,
];

const failures = [];
const fail = (url, message) => {
  failures.push(`${url} — ${message}`);
};

function sitemapUrls() {
  const xml = fs.readFileSync(path.resolve("public/sitemap.xml"), "utf8");
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}

const all = (html, re) => [...html.matchAll(re)];

function attr(tag, name) {
  const m = tag.match(new RegExp(`${name}=["']([^"']*)["']`, "i"));
  return m ? m[1] : "";
}

async function fetchPage(url) {
  const res = await fetch(url, { redirect: "manual" });
  const body = res.status < 300 ? await res.text() : "";
  return { status: res.status, location: res.headers.get("location"), body };
}

async function auditPage(loc) {
  const target = loc.replace(CANONICAL_ORIGIN, ORIGIN);
  const { status, body } = await fetchPage(target);
  if (status !== 200) return fail(loc, `expected 200, got ${status}`);

  const titles = all(body, /<title[^>]*>([\s\S]*?)<\/title>/gi).map((m) => m[1].trim());
  const descs = all(body, /<meta[^>]+name=["']description["'][^>]*>/gi).map((m) =>
    attr(m[0], "content")
  );
  const canons = all(body, /<link[^>]+rel=["']canonical["'][^>]*>/gi).map((m) =>
    attr(m[0], "href")
  );
  const h1s = all(body, /<h1[\s>][\s\S]*?<\/h1>/gi);
  const robots = all(body, /<meta[^>]+name=["']robots["'][^>]*>/gi).map((m) =>
    attr(m[0], "content")
  );

  if (titles.length !== 1) fail(loc, `expected 1 <title>, found ${titles.length}`);
  if (descs.length !== 1) fail(loc, `expected 1 meta description, found ${descs.length}`);
  if (canons.length !== 1) fail(loc, `expected 1 canonical, found ${canons.length}`);
  if (h1s.length !== 1) fail(loc, `expected 1 <h1>, found ${h1s.length}`);
  if (robots.some((r) => /noindex/i.test(r))) fail(loc, "sitemap URL is noindex");
  const norm = (u) => u.replace(/\/$/, "");
  if (canons[0] && norm(canons[0]) !== norm(loc))
    fail(loc, `canonical mismatch: ${canons[0]}`);

  for (const re of PLACEHOLDERS) {
    if (re.test(body)) fail(loc, `placeholder copy matched ${re}`);
  }

  for (const m of all(body, /<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      JSON.parse(m[1].trim());
    } catch {
      fail(loc, "invalid JSON-LD block");
    }
  }

  return { titles, descs };
}

async function main() {
  const urls = sitemapUrls();
  const list = LIMIT ? urls.slice(0, LIMIT) : urls;
  console.log(`Auditing ${list.length} sitemap URLs against ${ORIGIN}`);

  for (const p of PRIVATE_PATHS) {
    if (urls.some((u) => new URL(u).pathname.startsWith(p))) {
      fail(p, "private route present in sitemap");
    }
  }

  const seenTitles = new Map();
  const seenDescs = new Map();
  let done = 0;
  for (const loc of list) {
    const result = await auditPage(loc);
    if (result) {
      const [t] = result.titles;
      const [d] = result.descs;
      if (t) {
        if (seenTitles.has(t)) fail(loc, `duplicate title with ${seenTitles.get(t)}`);
        else seenTitles.set(t, loc);
      }
      if (d) {
        if (seenDescs.has(d)) fail(loc, `duplicate description with ${seenDescs.get(d)}`);
        else seenDescs.set(d, loc);
      }
    }
    if (++done % 25 === 0) console.log(`  ...${done}/${list.length}`);
  }

  // Nonexistent routes and COA ids must 404, never 200.
  for (const p of ["/this-page-does-not-exist-afl", "/coa/9999999", "/buy/not-a-real-peptide-afl"]) {
    const { status } = await fetchPage(`${ORIGIN}${p}`);
    if (status === 200) fail(p, "nonexistent URL returned 200 instead of 404");
  }

  if (failures.length) {
    console.error(`\nSEO audit FAILED with ${failures.length} issue(s):`);
    for (const f of failures) console.error(` - ${f}`);
    process.exit(1);
  }
  console.log(`\nSEO audit passed: ${list.length} URLs, no issues.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
