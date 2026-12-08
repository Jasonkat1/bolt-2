import { test, expect } from "@playwright/test";

test("SLU-PP-332 is named correctly at its unchanged address", async ({ request }) => {
  const html = await (await request.get("/peptides/slu-pp-322")).text();
  expect(html).toContain("<title>SLU-PP-332");
  expect(html).not.toContain("SLU-PP-322");
});

for (const [slug, name] of [["ara-290", "ARA-290"], ["kpv", "KPV"], ["epithalon", "Epithalon"]]) {
  test(`${name} answers where to buy and price`, async ({ request }) => {
    const html = await (await request.get(`/peptides/${slug}`)).text();
    expect(html).toContain(`Where can I buy ${name} in the USA?`);
    expect(html).toContain(`How much does ${name} cost?`);
  });
}
