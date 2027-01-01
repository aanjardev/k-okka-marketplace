import { Portal } from "@/components/portal/shell";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return <Portal base="/admin" path={"customers/" + (await params).id} />;
}
