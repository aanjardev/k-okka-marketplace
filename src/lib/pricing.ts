export function unitPrice(
  variant: { price: number; wholesale: number | null },
  sale: number,
  qty: number,
) {
  const promo = Math.ceil((variant.price * (100 - sale)) / 100);
  return qty >= 10 && variant.wholesale !== null
    ? Math.min(promo, variant.wholesale)
    : promo;
}
