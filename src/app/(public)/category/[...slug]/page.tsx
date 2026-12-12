import AdSlot from "@/components/layouts/AdSlot";
import { notFound } from "next/navigation";
import Link from "next/link";
import { navigation } from "@/lib/news";
import { ancestors } from "@/lib/tree";
import NewsListing from "@/components/search/NewsListing";
import type { Params } from "@/lib/format";
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<Params>;
}) {
  const path = (await params).slug.map(decodeURIComponent),
    cats = await navigation(),
    c = cats.find((i) => i.slug === path.at(-1));
  if (!c) notFound();
  const chain = ancestors(cats, c.id);
  if (path.length > 1 && path.join("/") !== chain.map((x) => x.slug).join("/"))
    notFound();
  return (
    <NewsListing
      title={c.name}
      params={{ ...(await searchParams), category: c.slug }}
    >
      <div className="my-3 flex flex-wrap items-center gap-2">
        {[
          ...chain.slice(0, -1),
          ...cats.filter((i) => i.parentId === c.id),
        ].map((x) => (
          <Link
            className="rounded-[20px] border border-[#e1dedd] bg-[#faf9f8] px-2.5 py-[3px] text-[13px] aria-[current=page]:bg-[#fbecef] aria-[current=page]:text-[#a4122a]"
            key={x.id}
            href={"/category/" + x.slug}
          >
            {x.name}
          </Link>
        ))}
      </div>
      <p>{c.description}</p>
      <AdSlot placement="category" category={c.slug} />
    </NewsListing>
  );
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const cats = await navigation(),
    slug = decodeURIComponent((await params).slug.at(-1) || "");
  const c = cats.find((x) => x.slug === slug);
  return {
    title: c?.seoTitle || c?.name,
    description: c?.seoDescription || c?.description,
  };
}
