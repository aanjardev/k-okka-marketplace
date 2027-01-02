import { Customer } from "../customer";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ status?: string | string[] }>;
}) {
  const { status } = await searchParams;
  return (
    <Customer
      url="/orders"
      status={typeof status === "string" ? status : undefined}
    />
  );
}
