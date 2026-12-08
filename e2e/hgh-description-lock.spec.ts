import { expect, test } from "@playwright/test";
import { getProductDescription } from "../src/lib/productDescriptionUpdate";
import { getProductLanding } from "../src/data/productLandingRegistry";

const HGH_EXACT =
  "HGH 191aa for sale: 210IU kit of seven 30IU vials, $800, 99.5% HPLC purity with a lot-matched third-party COA. Same-day US shipping.";

test("HGH meta description is locked to the owner's exact wording", () => {
  expect(getProductDescription("hgh", "")).toBe(HGH_EXACT);
  expect(getProductLanding("hgh")?.seoDescription).toBe(HGH_EXACT);
});

const REVIEW_WORDING: [string, string][] = [
  ["retatrutide", "Retatrutide Peptide in 10mg, 30mg and 50mg vials. 99%+ purity. Lot-matched COAs, Free US Shipping. Laboratory use only."],
  ["tirzepatide", "Explore Tirzepatide research peptide in 10mg and 30mg vials. View current prices and lot-matched COAs at Amino Fuel Labs. Laboratory research use only."],
  ["bpc-157", "Explore BPC-157 10mg research peptide from Amino Fuel Labs. View current pricing, product specifications and lot-matched COAs. Laboratory use only."],
  ["tb-500", "View TB-500 10mg research peptide at Amino Fuel Labs. Review current pricing, product specifications and lot-specific COAs. Laboratory research use only."],
  ["ghk-cu", "Explore GHK-Cu 100mg copper peptide from Amino Fuel Labs. Check current pricing, product specifications and lot-matched COAs. Laboratory use only."],
  ["tesamorelin", "View Tesamorelin 10mg research peptide at Amino Fuel Labs. Review current pricing, product specifications and lot-matched COAs. Laboratory use only."],
  ["mots-c", "Explore MOTS-C research peptide in 10mg and 40mg vials. Compare current prices and lot-specific COAs at Amino Fuel Labs. Laboratory research use only."],
  ["kpv", "View KPV 10mg research peptide from Amino Fuel Labs. Review current pricing, product specifications and lot-matched COAs. Laboratory research use only."],
];

for (const [slug, expected] of REVIEW_WORDING) {
  test(`${slug} uses the Nov 2 2026 review description`, () => {
    expect(getProductDescription(slug, "")).toBe(expected);
    expect(getProductLanding(slug)?.seoDescription).toBe(expected);
  });
}

test("titles are untouched by the description update", () => {
  expect(getProductLanding("tesamorelin")?.seoTitle).toContain("Tesamorelin");
  expect(getProductLanding("mots-c")?.seoTitle).toContain("MOTS");
  expect(getProductLanding("retatrutide")?.seoTitle).toContain("Retatrutide");
});
