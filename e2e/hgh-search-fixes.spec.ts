import { test, expect } from "@playwright/test";

test("hgh: title, $800 price, single self-canonical, no repeated questions", async ({ request }) => {
  const res = await request.get("/peptides/hgh");
  expect(res.status()).toBe(200);
  const html = await res.text();
  expect(html).toContain("<title>HGH 191aa for Sale: 210IU Kit, 99.5% HPLC | Amino Fuel Labs</title>");
  expect(html).toContain("is $800 — about $3.81 per IU");
  expect(html).not.toContain("$750");
  expect(html.match(/rel="canonical"/g)?.length).toBe(1);
  expect(html).toContain('rel="canonical" href="https://www.aminofuellabs.com/peptides/hgh"');
  for (const g of [
    "What purity is your HGH for sale?",
    "How is HGH 191aa purity verified?",
    "Which analytical methods appear on the HGH 191aa certificate?",
    "What is HGH 191aa used for in laboratory work?",
    "How should the vials be stored?",
  ]) expect(html).not.toContain(g);
});
