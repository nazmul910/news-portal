import { notFound } from "next/navigation";
import { blocks } from "@/lib/news";
import NewsListing from "@/components/search/NewsListing";
import RegionalFilter from "@/components/search/RegionalFilter";
import { descendants } from "@/lib/tree";
import type { Params } from "@/lib/format";
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<Params>;
}) {
  const slug = decodeURIComponent((await params).slug.at(-1) || ""),
    places = await blocks("locations"),
    place = places.find((p) => p.slug === slug);
  if (!place) notFound();
  const ids = descendants(
    places.map((x) => ({ ...x, name: x.title })),
    place.id,
  );
  return (
    <NewsListing
      title={place.title}
      params={await searchParams}
      extra={{
        OR: places
          .filter((x) => ids.includes(x.id))
          .map((x) => ({ region: { contains: x.title } })),
      }}
    >
      <RegionalFilter places={places} />
    </NewsListing>
  );
}
