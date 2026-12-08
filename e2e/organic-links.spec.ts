import { test, expect } from "@playwright/test";

const BASE = "http://localhost:8080";

for (const slug of ["retatrutide", "bpc-157", "epithalon", "hgh"]) {
  test(`${slug}: one related-links section, Epithalon vs MOTS-C linked in first HTML`, async ({ request }) => {
    const html = await (await request.get(`${BASE}/peptides/${slug}`)).text();
    expect(html.match(/id="internal-link-hub-heading"/g)?.length).toBe(1);
    expect(html).toContain('href="/epithalon-vs-mots-c"');
    expect(html).toContain(`rel="canonical" href="https://www.aminofuellabs.com/peptides/${slug}"`);
  });
}
