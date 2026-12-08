/**
 * Ensures every active parent catalog product is reachable from the
 * /research-peptides-for-sale catalog listing and links to a canonical
 * /buy page. Fails the build if a future product is silently omitted.
 */
import { productsMinimal } from "../src/data/productsMinimal";
import { VARIANT_CHILD_IDS } from "../src/components/VariantChips";
import { HIDDEN_PRODUCT_IDS } from "../src/data/hiddenProducts";
import { getProductPagePath } from "../src/utils/productPageSlug";

const SUPPLY_IDS = new Set([998, 999]);

const problems: string[] = [];

const parents = productsMinimal.filter(
  (p) => !VARIANT_CHILD_IDS.has(p.id) && !HIDDEN_PRODUCT_IDS.has(p.id),
);

const seen = new Set<number>();
for (const p of parents) {
  if (seen.has(p.id)) problems.push(`Duplicate catalog id ${p.id}`);
  seen.add(p.id);
  if (SUPPLY_IDS.has(p.id)) continue;
  if (!getProductPagePath(p.id)) {
    problems.push(`Product ${p.id} (${p.name}) has no canonical /buy page mapping`);
  }
}

const compounds = parents.filter((p) => !SUPPLY_IDS.has(p.id));

if (problems.length) {
  console.error(
    `[catalog-coverage] FAILED (${problems.length} issues):\n` +
      problems.map((p) => ` - ${p}`).join("\n"),
  );
  process.exit(1);
}
console.log(
  `[catalog-coverage] OK — ${compounds.length} compounds + ${parents.length - compounds.length} supplies listing(s) covered`,
);
