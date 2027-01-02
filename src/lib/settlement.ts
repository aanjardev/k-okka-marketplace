type Order = {
  amount: number;
  fee: number;
  net: number;
  commission: number;
  status: string;
  issue?: { refund: number } | null;
};

// Original charge and shipping fee remain immutable for invoices.
export function totals(o: Order) {
  const voided = o.status === "CANCELLED" || o.status === "REFUNDED";
  const refund = voided ? o.amount : (o.issue?.refund ?? 0);
  const retained = o.amount - refund;
  const shipping = Math.min(retained, o.fee);
  const subsidy = voided ? 0 : o.net + o.commission - (retained - shipping);
  return { refund, retained, shipping, subsidy };
}

// A claim has a single final decision. Use the terms agreed at checkout.
export function afterRefund(
  o: Order & { commissionRate: number | null },
  refund: number,
) {
  if (!Number.isSafeInteger(refund) || refund < 0 || refund > o.amount)
    throw RangeError("Refund tidak valid");
  if (refund === o.amount) return { net: 0, commission: 0 };
  const paid = o.amount - o.fee;
  const remaining = Math.max(0, paid - refund);
  const original = o.net + o.commission;
  const prorate = (value: number) =>
    paid === 0
      ? value
      : Number((BigInt(value) * BigInt(remaining)) / BigInt(paid));
  const base = prorate(original);
  const commission =
    o.commissionRate === null
      ? prorate(o.commission)
      : Math.floor((base * o.commissionRate) / 100);
  return { commission, net: base - commission };
}
