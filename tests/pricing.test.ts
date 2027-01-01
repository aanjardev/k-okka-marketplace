import { expect, test } from "vitest";
import { unitPrice } from "../src/lib/pricing";
test.each([
  [0, 9, 10001],
  [0, 10, 8000],
  [10, 10, 8000],
  [30, 10, 7001],
  [10, 1, 9001],
])("diskon %i persen untuk %i unit", (sale, qty, price) => {
  expect(unitPrice({ price: 10001, wholesale: 8000 }, sale, qty)).toBe(price);
});
test("varian tanpa harga grosir", () =>
  expect(unitPrice({ price: 12000, wholesale: null }, 0, 20)).toBe(12000));
