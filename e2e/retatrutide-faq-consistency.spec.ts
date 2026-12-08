import { test, expect } from "@playwright/test";

test("Retatrutide FAQ reports purity per strength, no duplicates, lot-documented storage", async ({ request }) => {
  const html = await (await request.get("/peptides/retatrutide")).text();
  expect(html).toContain("10mg lot 99.52%");
  expect(html).toContain("30mg lot 99.54%");
  expect(html).not.toContain("Certificate of Analysis reporting 99.52% purity");
  expect(html).not.toContain("4–6 weeks");
  expect(html).not.toContain("used within 28 days");
  expect(html).toContain("Follow the storage and handling instructions documented for the exact lot");
  expect(html).not.toContain("What purity is your Retatrutide?");
  expect(html).not.toContain("Why is Retatrutide called a triple agonist");
});
