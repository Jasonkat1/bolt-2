import { expect, test } from "@playwright/test";
import { canonicalRedirect } from "../src/server";

const RETATRUTIDE_30MG = {
  lot: "AFL-RETA30-2026-890",
  testDate: "2026-03-16",
  hplcPurity: "99.54%",
  coaPath: "/coa/13",
};

test("30mg Retatrutide SSR and hydrated selection use the same lot documentation", async ({ page }) => {
  const response = await page.goto("/peptides/retatrutide?variant=13", {
    waitUntil: "domcontentloaded",
  });
  expect(response?.status()).toBe(200);
  const html = (await response?.body())?.toString() ?? "";
  expect(html).toContain(RETATRUTIDE_30MG.lot);
  expect(html).toContain(RETATRUTIDE_30MG.testDate);
  expect(html).toContain(RETATRUTIDE_30MG.hplcPurity);
  expect(html).toContain(`href="${RETATRUTIDE_30MG.coaPath}"`);
  expect(html).not.toContain("AFL-RETA10-2026-001");

  await page.keyboard.press("Escape");
  await expect(page.getByRole("radio", { name: /30mg/ }).first()).toHaveAttribute("aria-checked", "true");
  await expect(page.getByText(RETATRUTIDE_30MG.lot, { exact: true })).toBeVisible();
  await expect(page.getByText(RETATRUTIDE_30MG.hplcPurity, { exact: true }).first()).toBeVisible();
  await expect(page.locator(`a[href="${RETATRUTIDE_30MG.coaPath}"]`).first()).toBeVisible();
});

for (const target of [
  "/",
  "/peptides/bpc-157",
  "/learn/semaglutide-vs-tirzepatide-vs-retatrutide",
  "/peptides/retatrutide?variant=13&utm_source=test",
]) {
  test(`apex ${target} redirects in one permanent hop with its URL intact`, () => {
    const response = canonicalRedirect(
      new Request(`https://aminofuellabs.com${target}`, { method: "GET" }),
    );
    expect(response?.status).toBe(301);
    expect(response?.headers.get("location")).toBe(
      `https://www.aminofuellabs.com${target}`,
    );
  });
}

test("Retatrutide 30mg add-to-cart preserves variant SKU and price", async ({ page }) => {
  await page.goto("/peptides/retatrutide?variant=13", { waitUntil: "domcontentloaded" });
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: /add retatrutide 30mg to cart/i }).first().click();
  await expect.poll(() => page.evaluate(() => {
      const cart = JSON.parse(window.localStorage.getItem("afl:cart:v1") ?? "[]") as Array<{
        id: number;
        name: string;
        price: string;
      }>;
      return cart.find((entry) => entry.id === 13);
    })).toMatchObject({ id: 13, name: "Retatrutide 30mg", price: "$290.00" });
});

test("Server-Timing is present only on public responses", async ({ request }) => {
  const publicResponse = await request.get("/peptides/bpc-157");
  expect(publicResponse.headers()["server-timing"]).toMatch(
    /^entry;dur=\d+\.\d, ssr;dur=\d+\.\d, response;dur=\d+\.\d$/,
  );

  for (const privatePath of ["/cart", "/checkout"]) {
    const privateResponse = await request.get(privatePath);
    expect(privateResponse.headers()["server-timing"]).toBeUndefined();
  }
});