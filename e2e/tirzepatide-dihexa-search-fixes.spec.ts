import { test, expect } from "@playwright/test";

test("Tirzepatide: clear title, no duplicate purity/COA questions, single canonical", async ({ request }) => {
  const html = await (await request.get("/peptides/tirzepatide")).text();
  expect(html).toContain("<title>Tirzepatide for Sale: 10mg &amp; 30mg | Amino Fuel Labs</title>");
  expect(html).not.toContain("Is your Tirzepatide for sale really 99.5% HPLC pure?");
  expect(html).not.toContain("Does every Tirzepatide order include a third-party COA?");
  expect(html).not.toContain("veterinary");
  expect(html.match(/rel="canonical"/g)?.length).toBe(1);
  expect(html).toContain('rel="canonical" href="https://www.aminofuellabs.com/peptides/tirzepatide"');
});

test("Dihexa: $85 everywhere, no duplicate purity questions", async ({ request }) => {
  const html = await (await request.get("/peptides/dihexa")).text();
  expect(html).not.toContain("$95");
  expect(html).toContain("$85");
  expect(html).not.toContain("What purity is your Dihexa for sale?");
  expect(html).not.toContain("Is your Dihexa third-party tested?");
  expect(html).toContain('rel="canonical" href="https://www.aminofuellabs.com/peptides/dihexa"');
});
