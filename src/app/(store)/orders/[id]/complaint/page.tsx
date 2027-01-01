import { Transaction } from "../../../transaction";
export function generateStaticParams() {
  return [{ id: "KO-1024" }];
}
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <Transaction view="complaint" id={id} />;
}
