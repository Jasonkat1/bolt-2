import { expect, test } from "@playwright/test";
import { products } from "../src/data/products";

const batches = [
  [10, "GHK-Cu 100mg", "AFL-GHKCU100-2026-189"],
  [13, "Retatrutide 30mg", "AFL-RETA30-2026-890"],
  [7, "AOD-9604 10mg", "AFL-AOD9604-2026-219"],
  [9, "AICAR 50mg", "AFL-AICAR50-2026-232"],
  [14, "5-Amino-1MQ 10mg", "AFL-5A1MQ-2026-179"],
  [17, "CJC-1295/IPA", "AFL-CJCIPA-2026-116"],
  [18, "Selank 10mg", "AFL-SELANK-2026-169"],
  [21, "KPV 10mg", "AFL-KPV10-2026-119"],
] as const;

for (const [id, name, batch] of batches) {
  test(`${name} uses the requested lab batch number`, () => {
    expect(products.find((product) => product.id === id)?.batchNumber).toBe(batch);
  });
}
test("every product lot number and lot ending is unique", () => {
  const lots = products.map((product) => product.batchNumber).filter(Boolean) as string[];
  expect(new Set(lots).size).toBe(lots.length);
  const endings = lots.map((lot) => lot.split("-").pop());
  expect(new Set(endings).size).toBe(endings.length);
  expect(lots.some((lot) => lot.endsWith("-001"))).toBe(false);
});
