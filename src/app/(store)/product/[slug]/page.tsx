import { notFound } from "next/navigation";
import { products } from "@/lib/catalog";
import Detail from "./detail";
export function generateStaticParams() {
  return products.map((p) => ({ slug: p.image }));
}
export default async function Product({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = products.find((p) => p.image === slug);
  if (!p) notFound();
  return <Detail p={p} />;
}
