/**
 * Build-time consistency check: the lightweight homepage/footer link list must
 * match the published category hubs exactly (same slugs, same order).
 */
import { CATEGORY_HUBS } from "../src/data/categoryHubs";
import { CATEGORY_HUB_LINKS } from "../src/data/categoryHubLinks";

const hubSlugs = CATEGORY_HUBS.map((h) => h.slug).join(",");
const linkSlugs = CATEGORY_HUB_LINKS.map((l) => l.slug).join(",");

if (hubSlugs !== linkSlugs) {
  console.error(
    `Category hub links out of sync.\n  hubs : ${hubSlugs}\n  links: ${linkSlugs}`
  );
  process.exit(1);
}

for (const hub of CATEGORY_HUBS) {
  if (hub.products.length === 0) {
    console.error(`Category hub /research-peptides/${hub.slug} has no active products.`);
    process.exit(1);
  }
  if (hub.title.length < 40 || hub.title.length > 70) {
    console.error(`Category hub ${hub.slug} title length ${hub.title.length} out of range.`);
    process.exit(1);
  }
  if (hub.description.length < 115 || hub.description.length > 165) {
    console.error(
      `Category hub ${hub.slug} description length ${hub.description.length} out of range.`
    );
    process.exit(1);
  }
}

console.log(`category hubs valid: ${CATEGORY_HUBS.length} hubs, all with active products`);
