export function normalizeProductName(name: string): string {
  return name.toLowerCase().replace(/\s+/g, " ").trim();
}

export type AuthoritativeProductLite = { id: number; name: string; price: number };

/**
 * Resolve the authoritative product for a cart line. Prefers the ID match
 * when the ID's product name agrees with the cart name; otherwise falls back
 * to the name match. Protects receipts when an old/stale cart sends a
 * mismatched ID (e.g. NAD+ 500mg with a previous Epithalon ID).
 */
export function resolveAuthoritativeProduct(
  id: number,
  rawName: string,
  byId: Map<number, AuthoritativeProductLite>,
  byName: Map<string, AuthoritativeProductLite>,
): AuthoritativeProductLite | undefined {
  const normalizedRawName = normalizeProductName(rawName);
  const productById = byId.get(id);
  const productByName = byName.get(normalizedRawName);
  const idNameMatches = productById
    ? normalizeProductName(productById.name) === normalizedRawName
    : false;
  return productById && (idNameMatches || !productByName) ? productById : productByName;
}