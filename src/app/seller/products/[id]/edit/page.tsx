import { Portal } from "@/components/portal/shell";
import { products } from "@/lib/catalog";
import { notFound } from "next/navigation";
const ids = products
  .map((p) => ({ id: p.image, merchant: p.merchant }))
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
  if (!ids.includes(id) && !/^local-\d+$/.test(id)) notFound();
  return <Portal base="/seller" path={"products/" + id + "/edit"} />;
}
