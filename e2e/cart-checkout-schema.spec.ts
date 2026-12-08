/**
 * Cart & checkout SEO regression tests.
 *
 * Locks in the 2026-09-24 robots.txt decision: /cart and /checkout are now
 * crawlable (no Disallow), while the private-page protections stay in place:
 *   - server-rendered <meta name="robots" content="noindex,nofollow">
 *   - self-referencing canonical tag
 *   - no Product, Review, FAQPage or BreadcrumbList schema in the initial
 *     server HTML (these pages must never emit commerce/rich-result markup)
 *
 * Other private routes (account, profile, auth, login, orders, admin) remain
 * disallowed in robots.txt.
 */
import { test, expect } from "@playwright/test";

const BLOCKED_SCHEMA_TYPES = ["Product", "Review", "FAQPage", "BreadcrumbList"] as const;

const STILL_DISALLOWED = [
  "/account",
  "/profile",
  "/auth",
  "/login",
  "/orders",
  "/admin",
];

/** Extract every @type present in the page's ld+json blocks. */
function schemaTypes(html: string): string[] {
  const types: string[] = [];
  const blocks = html.matchAll(
    /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
  );
  for (const block of blocks) {
    for (const match of block[1].matchAll(/"@type"\s*:\s*["']([^"']+)["']/g)) {
      types.push(match[1]);
    }
  }
  return types;
}

function findBlockedSchema(html: string): string[] {
  const types = schemaTypes(html);
  return BLOCKED_SCHEMA_TYPES.filter((t) => types.includes(t));
}

/**
 * Assert the server-rendered head of a private page keeps its noindex
 * robots directive and self-canonical, and emits no blocked schema.
 */
function expectPrivatePageHtml(html: string, canonicalPath: string) {
  const robotsTag = html.match(/<meta[^>]+name=["']robots["'][^>]*>/i);
  expect(robotsTag, "robots meta must be server-rendered").toBeTruthy();
  const robotsContent = robotsTag![0].match(/content=["']([^"']*)["']/i)?.[1] ?? "";
  expect(robotsContent).toContain("noindex");
  expect(robotsContent).toContain("nofollow");

  const canonicalTag = html.match(
    new RegExp(`<link[^>]+rel=["']canonical["'][^>]*>`, "i"),
  );
  expect(canonicalTag, "self-canonical must be server-rendered").toBeTruthy();
  const canonicalHref =
    canonicalTag![0].match(/href=["']([^"']*)["']/i)?.[1] ?? "";
  expect(canonicalHref).toBe(`https://www.aminofuellabs.com${canonicalPath}`);

  expect(findBlockedSchema(html)).toEqual([]);
}

test.describe("robots.txt", () => {
  test("/cart and /checkout are no longer disallowed; other private routes still are", async ({
    request,
  }) => {
    const res = await request.get("/robots.txt");
    expect(res.status()).toBe(200);
    const body = await res.text();
    expect(body).not.toMatch(/^Disallow:\s*\/cart\s*$/m);
    expect(body).not.toMatch(/^Disallow:\s*\/checkout\s*$/m);
    for (const path of STILL_DISALLOWED) {
      expect(body, `${path} must stay disallowed`).toMatch(
        new RegExp(`^Disallow:\\s*${path}\\s*$`, "m"),
      );
    }
  });
});

test.describe("cart", () => {
  test("empty cart initial HTML: noindex,nofollow, self-canonical, no commerce schema", async ({
    request,
  }) => {
    const res = await request.get("/cart");
    expect(res.status()).toBe(200);
    expectPrivatePageHtml(await res.text(), "/cart");
  });

  test("populated cart initial HTML: noindex,nofollow, self-canonical, no commerce schema", async ({
    page,
  }) => {
    // Populate the cart through the real UI on a canonical product page.
    await page.goto("/peptides/bpc-157", { waitUntil: "domcontentloaded" });
    // Dismiss the welcome/sign-up dialog if it rendered.
    await page.keyboard.press("Escape");
    const closeX = page.getByRole("button", { name: /close/i }).first();
    if (await closeX.isVisible().catch(() => false)) {
      await closeX.click().catch(() => {});
    }
    const addBtn = page
      .getByRole("button", { name: /add .+ to cart/i })
      .first();
    await addBtn.waitFor({ state: "visible", timeout: 30_000 });
    await addBtn.click();
    await expect
      .poll(() =>
        page.evaluate(() => {
          try {
            return JSON.parse(
              window.localStorage.getItem("afl:cart:v1") ?? "[]",
            ).length;
          } catch {
            return 0;
          }
        }),
      )
      .toBeGreaterThan(0);

    // Navigate to /cart and capture the raw server response (initial HTML),
    // not the hydrated DOM.
    const response = await page.goto("/cart", { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);
    expectPrivatePageHtml((await response!.body()).toString(), "/cart");
  });
});

test.describe("checkout", () => {
  test("checkout initial HTML: noindex,nofollow, self-canonical, no commerce schema", async ({
    request,
  }) => {
    const res = await request.get("/checkout");
    expect(res.status()).toBe(200);
    expectPrivatePageHtml(await res.text(), "/checkout");
  });
});
