import Pagination from "@/components/common/Pagination";
import PublicationTime from "@/components/common/PublicationTime";
import type { Params } from "@/lib/format";
import Link from "next/link";
import { listNews } from "@/lib/news";
export default async function Following({
  cats,
  tags,
  notify,
  params,
}: {
  cats: string[];
  tags: string[];
  notify: boolean;
  params: Params;
}) {
  if (!cats.length && !tags.length) return null;
  const { rows, total, page } = await listNews(
    { page: params.followingPage },
    {
      OR: [
        { categoryId: { in: cats } },
        { tags: { some: { id: { in: tags }, active: true } } },
      ],
    },
  );
  return (
    <section className="rounded-[10px] border border-[#e1e2e6] bg-white shadow-[0_2px_4px_#15162204] mb-4 min-w-0 p-[18px] compact:p-[14px]">
      <h2 className="text-[20px] font-semibold">অনুসরণ করা বিষয়ের সংবাদ</h2>
      {notify && page === 1 && rows[0] && (
        <p className="text-[14px] text-news-muted">
          সর্বশেষ প্রকাশনা · {rows[0].title}
        </p>
      )}
      {rows.length ? (
        rows.map((s) => (
          <Link
            key={s.id}
            className="flex items-center justify-between gap-2.5 border-t border-[#eee] py-[9px] tabular-nums"
            href={"/news/" + s.slug}
          >
            <span>{s.title}</span>
            {s.publishedAt && (
              <PublicationTime
                value={s.publishedAt}
                className="shrink-0 text-[13px] text-news-muted"
              />
            )}
          </Link>
        ))
      ) : (
        <p>এখনও কোনো সংবাদ নেই।</p>
      )}
      <Pagination
        page={page}
        total={total}
        pageKey="followingPage"
        params={params}
      />
    </section>
  );
}
