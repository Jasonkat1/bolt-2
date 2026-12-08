import { expect, test } from "@playwright/test";
import { products } from "../src/data/products";
import { productsMinimal } from "../src/data/productsMinimal";
import { PRODUCT_VARIANTS } from "../src/components/VariantChips";

test("Retatrutide 10mg costs $105 in the catalog and selected variant", () => {
  expect(products.find((product) => product.id === 12)?.price).toBe("$105.00");
  expect(productsMinimal.find((product) => product.id === 12)?.price).toBe("$105.00");
  expect(PRODUCT_VARIANTS[12].resolve("10mg")).toMatchObject({ id: 12, price: "$105.00" });
  expect(PRODUCT_VARIANTS[12].options[0].price).toBe("$105");
});

test("Retatrutide 30mg costs $290 in the catalog and selected variant", () => {
  expect(products.find((product) => product.id === 13)?.price).toBe("$290.00");
  expect(productsMinimal.find((product) => product.id === 13)?.price).toBe("$290.00");
  expect(PRODUCT_VARIANTS[12].resolve("30mg")).toMatchObject({ id: 13, price: "$290.00" });
  expect(PRODUCT_VARIANTS[12].options[1].price).toBe("$290");
});

test("Tirzepatide 10mg costs $100 in the catalog and selected variant", () => {
  expect(products.find((product) => product.id === 15)?.price).toBe("$100.00");
  expect(productsMinimal.find((product) => product.id === 15)?.price).toBe("$100.00");
  expect(PRODUCT_VARIANTS[15].resolve("10mg")).toMatchObject({ id: 15, price: "$100.00" });
  expect(PRODUCT_VARIANTS[15].options[0].price).toBe("$100");
});

test("Tirzepatide 30mg costs $290 in the catalog and selected variant", () => {
  expect(products.find((product) => product.id === 38)?.price).toBe("$290.00");
  expect(PRODUCT_VARIANTS[15].resolve("30mg")).toMatchObject({ id: 38, price: "$290.00" });
  expect(PRODUCT_VARIANTS[15].options[1].price).toBe("$290");
});
