/**
 * Promo rule lock (owner rule, Nov 14 2026):
 * All 20% codes (FIRST20, 20OFF, RESEARCH20, JK20, AK20, KK20, JMK20)
 * discount everything EXCEPT HGH — the discount applies to the non-HGH
 * items only, and HGH stays at full price.
 *
 * Cart: HGH kit ($800) + Retatrutide 10mg ($105).
 * With 20OFF the discount must be 20% of the non-HGH items only,
 * never 20% of the full subtotal.
 */
import { test, expect } from "@playwright/test";

const HGH_PRICE = 800;

async function addToCart(page: import("@playwright/test").Page, path: string, productId: number) {
  await page.goto(path);
  const cta = page.locator('[data-cta="add-to-cart"]').first();
  await cta.waitFor({ state: "visible" });
  await cta.click();
  // Wait until the item is actually persisted before navigating away.
  await page.waitForFunction(
    (id) => (window.localStorage.getItem("afl:cart:v1") ?? "").includes(`"id":${id}`),
    productId,
  );
}

test.beforeEach(async ({ context }) => {
  await context.addCookies([
    { name: "age_verified", value: "true", domain: "localhost", path: "/" },
  ]);
});

test("20% code discounts non-HGH items only, HGH stays full price", async ({ page }) => {
  // Add HGH ($800) and Retatrutide 10mg ($105) to the cart.
  await addToCart(page, "/peptides/hgh", 33);
  await addToCart(page, "/peptides/retatrutide", 12);

  // Apply the 20% code at checkout. A welcome/upsell dialog may open over
  // the page — dismiss it first.
  await page.goto("/checkout");
  const dialog = page.getByRole("dialog");
  for (let i = 0; i < 3 && (await dialog.isVisible().catch(() => false)); i++) {
    const closer = dialog
      .getByRole("button", { name: /close|no thanks|maybe later|continue/i })
      .first();
    if (await closer.isVisible().catch(() => false)) await closer.click({ force: true });
    else await page.keyboard.press("Escape");
    await page.waitForTimeout(600);
  }
  const promoInput = page.getByPlaceholder("Enter code");
  await promoInput.waitFor({ state: "visible" });
  await promoInput.fill("20OFF");
  // Dispatch the click directly: the checkout header animates, so a normal
  // click never sees the button as "stable".
  await page.locator('button[aria-label="Apply discount code"]').dispatchEvent("click");

  // Wait for the discount row and read the order summary amounts.
  await page.waitForFunction(() => document.body.innerText.includes("Discount (20OFF)"));
  const summaryText = await page.locator("body").innerText();

  const money = (label: string) => {
    const m = summaryText.match(new RegExp(`${label}\\s*\\n?\\s*-?\\$([\\d,]+\\.\\d{2})`));
    return m ? parseFloat(m[1].replace(",", "")) : NaN;
  };
  const subtotal = money("Subtotal");
  const discount = money("Discount \\(20OFF\\)");

  expect(subtotal).toBeGreaterThan(HGH_PRICE);
  // Discount equals 20% of the non-HGH subtotal (within a cent of rounding),
  // and is strictly less than 20% of the full subtotal (HGH excluded).
  const expected = Math.round((subtotal - HGH_PRICE) * 0.2 * 100) / 100;
  expect(Math.abs(discount - expected)).toBeLessThanOrEqual(0.01);
  expect(discount).toBeLessThan(Math.round(subtotal * 0.2 * 100) / 100);
});
