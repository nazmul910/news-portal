import { notFound } from "next/navigation";
import { isModule } from "@/lib/modules";
import EditorPage from "@/components/dashboard/management/EditorPage";
export default async function Page({
  params,
}: {
  params: Promise<{ module: string; id: string }>;
}) {
  const { module: k, id } = await params;
  if (!isModule(k)) notFound();
  return <EditorPage k={k} id={decodeURIComponent(id)} />;
}
