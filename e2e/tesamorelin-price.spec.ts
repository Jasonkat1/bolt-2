import { expect, test } from "@playwright/test";
import { products } from "../src/data/products";
import { productsMinimal } from "../src/data/productsMinimal";
import { getProductLanding } from "../src/data/productLandingRegistry";

test("Tesamorelin 10mg costs $90 in catalogs and the product landing registry", () => {
  expect(products.find((product) => product.id === 32)?.price).toBe("$90.00");
  expect(productsMinimal.find((product) => product.id === 32)?.price).toBe("$90.00");
  expect(getProductLanding("tesamorelin")?.price).toBe(90);
});