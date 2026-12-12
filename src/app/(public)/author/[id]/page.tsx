import NewsImage from "@/components/common/NewsImage";
import { visible } from "@/lib/news";
import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import NewsListing from "@/components/search/NewsListing";
import type { Params } from "@/lib/format";
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Params>;
}) {
  const { id } = await params;
  const u = await db.user.findFirst({
    where: {
      id,
      OR: [
        { articles: { some: await visible() } },
        { contributions: { some: await visible() } },
      ],
    },
    select: { name: true, bio: true, designation: true, portrait: true },
  });
  if (!u) notFound();
  return (
    <NewsListing
      title={u.name}
      params={{ ...(await searchParams), author: id }}
    >
      {u.portrait && (
        <NewsImage width={80} height={80} src={u.portrait} alt={u.name} />
      )}
      <p>{u.designation}</p>
      <p>{u.bio}</p>
    </NewsListing>
  );
}
