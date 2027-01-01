import { Discover } from "../../discover";

import { slugify, merchants } from "@/lib/catalog";
const slugs = merchants.map((m) => m.name).map(slugify);
export function generateStaticParams() {
  return slugs.map((slug) => ({ slug }));
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return <Discover view="store" slug={slug} />;
}
