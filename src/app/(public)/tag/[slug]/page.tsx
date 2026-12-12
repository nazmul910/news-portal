import { notFound } from "next/navigation";
import { activeTags } from "@/lib/news";
import type { Params } from "@/lib/format";
import NewsListing from "@/components/search/NewsListing";
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Params>;
}) {
  const slug = decodeURIComponent((await params).slug),
    t = (await activeTags()).find((i) => i.slug === slug);
  if (!t) notFound();
  return (
    <NewsListing title={t.name} params={{ ...(await searchParams), tag: slug }}>
      <p>{t.description}</p>
    </NewsListing>
  );
}
