import {
  assertEquals,
  assert,
} from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  resolveAuthoritativeProduct,
  normalizeProductName,
  type AuthoritativeProductLite,
} from "./pricing.ts";

// Build a small product catalog mirroring the live data: NAD+ 500mg ($125)
// lives at id=20, while id=22 used to belong to Epithalon ($50). Older carts
// can still send id=22 with the NAD+ name attached.
const CATALOG: AuthoritativeProductLite[] = [
  { id: 20, name: "NAD+ 500mg", price: 125 },
  { id: 22, name: "Epithalon 10mg", price: 50 },
  { id: 7, name: "BPC-157 5mg", price: 45 },
];

function buildMaps(catalog: AuthoritativeProductLite[]) {
  const byId = new Map<number, AuthoritativeProductLite>();
  const byName = new Map<string, AuthoritativeProductLite>();
  for (const p of catalog) {
    byId.set(p.id, p);
    byName.set(normalizeProductName(p.name), p);
  }
  return { byId, byName };
}

Deno.test("stale NAD+ 500mg cart with mismatched ID still resolves to $125", () => {
  const { byId, byName } = buildMaps(CATALOG);

  // Simulate an old cart line: name says NAD+ 500mg but the ID is the
  // previous Epithalon ID (22).
  const staleId = 22;
  const staleName = "NAD+ 500mg";
  const quantity = 2;

  const product = resolveAuthoritativeProduct(staleId, staleName, byId, byName);

  assert(product, "expected to resolve a product for a stale NAD+ cart line");
  assertEquals(product!.id, 20, "should resolve to the real NAD+ product id");
  assertEquals(product!.name, "NAD+ 500mg");
  assertEquals(product!.price, 125, "receipt unit price must be $125, not $50");

  const lineTotal = product!.price * quantity;
  assertEquals(lineTotal, 250, "line total must reflect $125 x quantity");
});

Deno.test("matching ID and name still resolves via the ID (handles duplicate names)", () => {
  const { byId, byName } = buildMaps(CATALOG);
  const product = resolveAuthoritativeProduct(20, "NAD+ 500mg", byId, byName);
  assertEquals(product?.id, 20);
  assertEquals(product?.price, 125);
});

Deno.test("name whitespace/case differences still resolve correctly", () => {
  const { byId, byName } = buildMaps(CATALOG);
  const product = resolveAuthoritativeProduct(99999, "  nad+   500MG  ", byId, byName);
  assertEquals(product?.id, 20);
  assertEquals(product?.price, 125);
});

Deno.test("unknown id and unknown name resolves to undefined", () => {
  const { byId, byName } = buildMaps(CATALOG);
  const product = resolveAuthoritativeProduct(99999, "Mystery Peptide", byId, byName);
  assertEquals(product, undefined);
});