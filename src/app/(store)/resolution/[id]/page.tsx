import { Transaction } from "../../transaction";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return <Transaction id={(await params).id} view="resolution" />;
}
