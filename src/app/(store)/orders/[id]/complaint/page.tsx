import { Transaction } from "../../../transaction";
import { notFound } from "next/navigation";
export function generateStaticParams() {
  return [{ id: "KO-1024" }];
}
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!/^KO-\d+$/.test(id)) notFound();
  return <Transaction view="complaint" id={id} />;
}
