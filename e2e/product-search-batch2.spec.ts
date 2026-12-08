import { test, expect } from "@playwright/test";

const pages = [
  { slug: "thymosin-alpha-1", title: "Thymosin Alpha-1 for Sale — 10mg | 99.4% HPLC + COA", gone: ["Is Tα1 stable at room temperature?"] },
  { slug: "aicar", title: "AICAR for Sale | 99.4% HPLC + COA | Amino Fuel Labs", gone: ["What purity is your AICAR?", "What purity is your AICAR for sale?"] },
  { slug: "ll-37", title: "LL-37 for Sale | 99.2% HPLC + COA | Amino Fuel Labs", gone: ["What purity is your LL-37 for sale?", "What does the COA cover?", "5 mg lyophilized vial"] },
  { slug: "dsip", title: "DSIP for Sale — 15mg | 99.1% HPLC + COA | Amino Fuel Labs", gone: ["Do you provide a COA?"] },
  { slug: "ara-290", title: "ARA-290 (Cibinetide) for Sale — 10mg, 99.2% HPLC + COA", gone: ["What purity is your ARA-290 for sale?", "Do you provide a COA?"] },
];

for (const p of pages) {
  test(`${p.slug}: title, single self-canonical, no repeated questions`, async ({ request }) => {
    const html = await (await request.get(`/peptides/${p.slug}`)).text();
    expect(html).toContain(`<title>${p.title}</title>`);
    expect(html.match(/rel="canonical"/g)?.length).toBe(1);
    expect(html).toContain(`rel="canonical" href="https://www.aminofuellabs.com/peptides/${p.slug}"`);
    for (const g of p.gone) expect(html).not.toContain(g);
  });
}
