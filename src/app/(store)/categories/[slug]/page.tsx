import { Discover } from "../../discover";
import { notFound } from "next/navigation";
import { slugify, categoryNames } from "@/lib/catalog";
const slugs = categoryNames.map(slugify);
export function generateStaticParams() {
  return slugs.map((slug) => ({ slug }));
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!slugs.includes(slug)) notFound();
  return <Discover view="categories" slug={slug} />;
}
