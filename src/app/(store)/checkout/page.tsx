import Purchase from "../purchase";
export default async function Checkout({
  searchParams,
}: {
  searchParams: Promise<{ buy?: string; qty?: string }>;
}) {
  const { buy, qty } = await searchParams;
  if (
    buy !== undefined &&
    (typeof buy !== "string" ||
      !/^[a-z0-9_-]+$/i.test(buy) ||
      typeof qty !== "string" ||
      !/^[1-9]\d?$/.test(qty))
  )
    return <p className="notice">Pilihan produk tidak valid.</p>;
  return (
    <Purchase
      checkout
      direct={buy ? { id: buy, qty: Number(qty) } : undefined}
    />
  );
}
