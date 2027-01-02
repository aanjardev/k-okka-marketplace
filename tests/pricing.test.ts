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

import { afterRefund, totals } from "../src/lib/settlement";
test.each([
  [0, 0],
  [10000, 0],
  [0, 10000],
  [10000, 10000],
  [24000, 0],
])("rekonsiliasi subsidi %i dan refund %i", (subsidy, refund) => {
  const o = {
    amount: 36000 - subsidy,
    fee: 12000,
    net: 22800,
    commission: 1200,
    commissionRate: 5,
    status: "PROCESSING",
  };
  const adjusted = { ...o, ...afterRefund(o, refund), issue: { refund } };
  const t = totals(adjusted);
  expect(adjusted.net + adjusted.commission + t.shipping).toBe(
    t.retained + t.subsidy,
  );
  expect(adjusted.commission).toBe(
    Math.floor((adjusted.net + adjusted.commission) * 0.05),
  );
  expect(t.subsidy).toBeGreaterThanOrEqual(0);
  expect(afterRefund(o, o.amount)).toEqual({ commission: 0, net: 0 });
});
