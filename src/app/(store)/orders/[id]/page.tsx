import { notFound } from "next/navigation";
import Tracking from "./tracking";
export function generateStaticParams() {
  return [{ id: "KO-1024" }];
}
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if ((await params).id !== "KO-1024") notFound();
  return <Tracking />;
}
