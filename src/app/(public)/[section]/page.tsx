import { articleReadingClasses } from "@/components/article/prose-classes";
import NewsImage from "@/components/common/NewsImage";
import { notFound } from "next/navigation";
import { blocks } from "@/lib/news";
import { db } from "@/lib/db";
import NewsListing from "@/components/search/NewsListing";
import RegionalFilter from "@/components/search/RegionalFilter";
import AuthorDirectory from "@/components/account/AuthorDirectory";
import ReaderForm from "@/components/account/ReaderForm";
import type { Params } from "@/lib/format";
const sections: Record<string, string> = {
  latest: "সর্বশেষ সংবাদ",
  "most-read": "সর্বাধিক পঠিত",
  "breaking-news": "শিরোনাম",
  trending: "আলোচিত সংবাদ",
  search: "সংবাদ অনুসন্ধান",
  region: "আঞ্চলিক সংবাদ",
  archive: "সংবাদ আর্কাইভ",
  videos: "ভিডিও",
  photos: "ছবি",
  opinion: "মতামত",
  editorial: "সম্পাদকীয়",
  "special-report": "বিশেষ প্রতিবেদন",
  "fact-check": "ফ্যাক্ট চেক",
  live: "লাইভ",
};
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ section: string }>;
  searchParams: Promise<Params>;
}) {
  const key = decodeURIComponent((await params).section);
  const p = await searchParams;
  if (key === "our-team") return <AuthorDirectory />;
  if (key === "contact" || key === "submit-news" || key === "advertise")
    return (
      <main className="mx-auto w-full max-w-[1320px] px-[clamp(16px,3.2vw,47px)] compact:px-[15px] pt-[30px] pb-[50px]">
        <ReaderForm kind={key} />
      </main>
    );
  if (key === "epaper") {
    const issues = await blocks("epaper");
    return (
      <main className="mx-auto w-full max-w-[1320px] px-[clamp(16px,3.2vw,47px)] compact:px-[15px] pt-[30px] pb-[50px]">
        <h1 className="my-2.5 font-news-serif text-[clamp(30px,3.6vw,48px)] leading-[1.45] font-bold">
          ই-পেপার
        </h1>
        {issues.length ? (
          issues.map((i) => (
            <a
              className="rounded-[10px] border border-[#e1e2e6] bg-white shadow-[0_2px_4px_#15162204] mb-4 min-w-0 p-[18px] compact:p-[14px]"
              key={i.id}
              href={i.link}
              target="_blank"
              rel="noreferrer"
            >
              {i.image && <NewsImage src={i.image} alt={i.title} />} {i.title}
            </a>
          ))
        ) : (
          <p className="p-9 text-center text-[#666]">
            এখনও কোনো সংস্করণ প্রকাশিত হয়নি।
          </p>
        )}
      </main>
    );
  }
  if (sections[key])
    return (
      <NewsListing
        title={sections[key]}
        params={{
          ...p,
          ...(key === "most-read" ? { sort: "read" } : {}),
          ...([
            "videos",
            "photos",
            "opinion",
            "editorial",
            "special-report",
            "fact-check",
            "live",
          ].includes(key)
            ? { type: sections[key] }
            : {}),
        }}
        filters={["search", "archive", "region"].includes(key)}
        extra={
          key === "breaking-news"
            ? { breaking: true }
            : key === "region"
              ? { region: { not: "" } }
              : key === "trending"
                ? { tags: { some: { active: true, trending: true } } }
                : {}
        }
      >
        {key === "region" && (
          <RegionalFilter places={await blocks("locations")} />
        )}
      </NewsListing>
    );
  const page = (await blocks("pages")).find((b) => b.slug === key);
  if (!page) notFound();
  return (
    <main className="mx-auto w-full max-w-[1320px] px-[clamp(16px,3.2vw,47px)] compact:px-[15px] pt-[30px] pb-[50px]">
      <h1 className="my-2.5 font-news-serif text-[clamp(30px,3.6vw,48px)] leading-[1.45] font-bold">
        {page.title}
      </h1>
      <div className={articleReadingClasses + " whitespace-pre-line"}>
        {page.body}
      </div>
    </main>
  );
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  return {
    title:
      sections[section] ||
      (
        await db.block.findUnique({
          where: { kind_slug: { kind: "pages", slug: section } },
        })
      )?.title,
  };
}
