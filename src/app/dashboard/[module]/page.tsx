import { notFound } from "next/navigation";
import { isModule } from "@/lib/modules";
import type { Params } from "@/lib/format";
import ManagementPage from "@/components/dashboard/management/ManagementPage";
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ module: string }>;
  searchParams: Promise<Params>;
}) {
  const k = (await params).module;
  if (!isModule(k)) notFound();
  return <ManagementPage k={k} p={await searchParams} />;
}
