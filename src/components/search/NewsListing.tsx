import { listNews, navigation, activeTags } from "@/lib/news";
import { bn, types, type Params } from "@/lib/format";
import StoryCard from "@/components/home/StoryCard";
import Pagination from "@/components/common/Pagination";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";
import Link from "next/link";
import { normalizeParams } from "@/lib/format";
import type { Prisma } from "@prisma/client";
export default async function NewsListing({
  title,
  params: rawParams,
  extra,
  children,
  filters = false,
}: {
  title: string;
  params: Params;
  extra?: Prisma.ArticleWhereInput;
  children?: React.ReactNode;
  filters?: boolean;
}) {
  const params = normalizeParams(rawParams);
  const [{ rows, total, page }, cats, tags] = await Promise.all([
    listNews(params, extra),
    navigation(),
    activeTags(),
  ]);
  return (
    <main className="mx-auto w-full max-w-[1320px] px-[clamp(16px,3.2vw,47px)] compact:px-[15px] pt-[30px] pb-[50px]">
      <p className="text-[14px] text-news-muted">
        <Link href="/">প্রচ্ছদ</Link>　/　{title}
      </p>
      <h1 className="my-2.5 font-news-serif text-[clamp(30px,3.6vw,48px)] leading-[1.45] font-bold">
        {title}
      </h1>
      {children}
      {filters && (
        <form className="my-5 flex flex-wrap items-center gap-[9px] border border-news-line bg-news-soft p-4">
          <Input
            className="w-auto min-w-0 compact:w-full"
            name="q"
            defaultValue={params.q}
            placeholder="সংবাদ খুঁজুন"
            aria-label="শব্দ"
          />
          <select
            className="max-w-full rounded-[6px] border border-input bg-white px-2.5 py-1.5 text-[#272727]"
            aria-label="বিভাগ"
            name="category"
            defaultValue={params.category}
          >
            <option value="">সব বিভাগ</option>
            {cats.map((c) => (
              <option value={c.slug} key={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            className="max-w-full rounded-[6px] border border-input bg-white px-2.5 py-1.5 text-[#272727]"
            aria-label="ট্যাগ"
            name="tag"
            defaultValue={params.tag}
          >
            <option value="">সব ট্যাগ</option>
            {tags.map((t) => (
              <option key={t.id} value={t.slug}>
                {t.name}
              </option>
            ))}
          </select>
          <select
            className="max-w-full rounded-[6px] border border-input bg-white px-2.5 py-1.5 text-[#272727]"
            aria-label="ধরন"
            name="type"
            defaultValue={params.type}
          >
            <option value="">সব ধরন</option>
            {types.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <Input
            className="w-auto min-w-0 compact:w-full"
            name="region"
            defaultValue={params.region}
            placeholder="এলাকা"
          />
          <label>
            শুরু{" "}
            <input
              className="w-auto min-w-0 compact:w-full max-w-full rounded-[6px] border border-input bg-white px-2.5 py-1.5 text-[#272727]"
              type="date"
              name="from"
              defaultValue={params.from}
            />
          </label>
          <label>
            শেষ{" "}
            <input
              className="w-auto min-w-0 compact:w-full max-w-full rounded-[6px] border border-input bg-white px-2.5 py-1.5 text-[#272727]"
              type="date"
              name="to"
              defaultValue={params.to}
            />
          </label>
          <select
            className="max-w-full rounded-[6px] border border-input bg-white px-2.5 py-1.5 text-[#272727]"
            name="sort"
            aria-label="সাজান"
            defaultValue={params.sort}
          >
            <option value="">সর্বশেষ</option>
            <option value="old">পুরোনো</option>
            <option value="read">সর্বাধিক পঠিত</option>
          </select>
          <Button>
            <Search />
            খুঁজুন
          </Button>
          <Link href="/search">মুছুন</Link>
        </form>
      )}
      <p className="my-[15px] text-[14px] text-news-muted">
        {bn(total)}টি সংবাদ
      </p>
      <div className="grid grid-cols-4 gap-5 tablet:grid-cols-3 compact:grid-cols-2 compact:gap-[13px]">
        {rows.map((s) => (
          <StoryCard
            placement="listing"
            key={s.id}
            story={s}
            showSummary={params.type === "ভিডিও"}
          />
        ))}
      </div>
      {!rows.length && (
        <p className="p-9 text-center text-[#666]">
          এই নির্বাচনে কোনো সংবাদ পাওয়া যায়নি।
        </p>
      )}
      <Pagination page={page} total={total} params={params} />
    </main>
  );
}
