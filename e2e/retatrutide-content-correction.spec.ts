import { expect, test } from "@playwright/test";

const VARIANTS = [
  { query: "", price: "$105.00", purity: "99.52%", coa: "/coa/12", size: "10mg" },
  { query: "?variant=13", price: "$290.00", purity: "99.54%", coa: "/coa/13", size: "30mg" },
  { query: "?variant=39", price: "$395.00", purity: "99.10%", coa: "/coa/39", size: "50mg" },
];

for (const v of VARIANTS) {
  test(`Retatrutide ${v.size} shows its own lot purity, no blanket 99.5%`, async ({ request }) => {
    const html = await (await request.get(`/peptides/retatrutide${v.query}`)).text();
    expect(html).toContain(`${v.purity}<!-- --> purity (reversed-phase HPLC)`);
    expect(html).toContain(`href="${v.coa}"`);
    expect(html).toContain(v.price);
    expect(html).toContain(`Lyophilized Powder (${v.size})`);
    expect(html).not.toContain(">99.5%<");
    expect(html).not.toContain("99.5% or higher");
  });
}

test("Retatrutide removes unsupported claims and links primary references", async ({ request }) => {
  const html = await (await request.get("/peptides/retatrutide")).text();
  expect(html).not.toContain("rather than in people");
  expect(html).not.toContain("lowest verified cost-per-mg");
  expect(html).not.toContain("within the last 12 months");
  expect(html).not.toContain("TRANSCEND");
  expect(html).toContain("published clinical findings do not establish the safety or efficacy of this supplier");
  expect(html).toContain('href="https://pubmed.ncbi.nlm.nih.gov/35985340/"');
  expect(html).toContain('href="https://pubmed.ncbi.nlm.nih.gov/37366315/"');
});

test("Unrelated product keeps its generic studied-for answer", async ({ request }) => {
  const html = await (await request.get("/peptides/bpc-157")).text();
  expect(html).toContain("not outcomes in people");
  expect(html).not.toContain("pubmed.ncbi.nlm.nih.gov/35985340");
});
