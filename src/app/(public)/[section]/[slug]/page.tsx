import { notFound, permanentRedirect } from "next/navigation";
import { loadArticle } from "@/server/read-article";
export default async function Page({
  params,
}: {
  params: Promise<{ section: string; slug: string }>;
}) {
  const { section, slug } = await params;
  const type: Record<string, string> = {
    videos: "ভিডিও",
    photos: "ছবি",
    live: "লাইভ",
  };
  if (!type[section]) notFound();
  const a = await loadArticle(decodeURIComponent(slug));
  if (a.type !== type[section]) notFound();
  permanentRedirect("/news/" + a.slug);
}
