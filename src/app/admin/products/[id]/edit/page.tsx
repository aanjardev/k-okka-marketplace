import { Portal } from "@/components/portal/shell";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <Portal base="/admin" path={"products/" + id + "/edit"} />;
}
