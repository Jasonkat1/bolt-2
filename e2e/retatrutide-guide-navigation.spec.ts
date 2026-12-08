import { test, expect } from "@playwright/test";

for (const guide of [
  "/retatrutide-research-guide",
  "/retatrutide-cost-per-mg",
  "/retatrutide-reconstitution-guide",
  "/retatrutide-vs-tirzepatide",
]) {
  test(`${guide} opens the canonical Retatrutide product rather than the catalog`, async ({ page }) => {
    await page.goto(guide, { waitUntil: "domcontentloaded" });
    await page.keyboard.press("Escape");
    await page.locator('main a[href="/peptides/retatrutide"]').first().click();
    await expect(page).toHaveURL(/\/peptides\/retatrutide(?:\?|$)/);
    await expect(page.getByRole("radio", { name: /30mg/ }).first()).toBeVisible();
  });
}