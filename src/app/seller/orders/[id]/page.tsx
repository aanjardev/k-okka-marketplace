import { Portal } from "@/components/portal/shell";
import { products } from "@/lib/catalog";
import { notFound } from "next/navigation";
const ids = products
  .slice(0, 6)
  .map((p, i) => ({ id: "KO-" + (1024 - i), merchant: p.merchant }))
  .filter((p) => !p.merchant)
  .map((x) => x.id);
export function generateStaticParams() {
  return ids.map((id) => ({ id }));
}
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!ids.includes(id) && !/^KO-\d+$/.test(id)) notFound();
  return <Portal base="/seller" path={"orders/" + id} />;
}
