import { Discover } from "../../discover";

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

  return <Discover view="categories" slug={slug} />;
}
