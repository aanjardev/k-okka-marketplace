import Detail from "./detail";
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return <Detail slug={(await params).slug} />;
}
