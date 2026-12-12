import Link from "next/link";
import { Newspaper, Layers, Tags, Eye, Plus, ArrowUpRight } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser, allowed } from "@/lib/auth";
import { bn, labels, dateBN } from "@/lib/format";
import { Button } from "@/components/ui/button";
import OverviewCharts from "./OverviewCharts";
export default async function Overview({ range }: { range: number }) {
  const u = await requireUser("dashboard"),
    canSee = allowed(u, "analytics"),
    canWrite = allowed(u, "article.write");
  if (!canSee)
    return (
      <>
        <h1 className="text-[clamp(25px,2.4vw,36px)] font-[650]">
          নিউজরুম ওভারভিউ
        </h1>
        <p>স্বাগতম, {u.name}।</p>
        {canWrite && <Link href="/dashboard/articles">View My Articles →</Link>}
      </>
    );
  const today = new Date(
      new Date(new Date().getTime() + 21600000).toISOString().slice(0, 10) +
        "T00:00:00+06:00",
    ),
    start = new Date(+today - (range - 1) * 86400000);
  const [
    total,
    catCount,
    tagCount,
    viewSum,
    categories,
    statuses,
    types,
    authors,
    pubDays,
    viewDays,
    recent,
  ] = await Promise.all([
    db.article.count({ where: { status: { not: "TRASHED" } } }),
    db.category.count(),
    db.tag.count(),
    db.article.aggregate({ _sum: { views: true } }),
    db.category.findMany({
      select: {
        name: true,
        _count: {
          select: { articles: { where: { status: { not: "TRASHED" } } } },
        },
      },
      orderBy: { articles: { _count: "desc" } },
    }),
    db.article.groupBy({ by: ["status"], _count: true }),
    db.article.groupBy({
      by: ["type"],
      where: { status: { not: "TRASHED" } },
      _count: true,
    }),
    db.user.findMany({
      where: { articles: { some: {} } },
      take: 5,
      select: {
        name: true,
        role: { select: { name: true } },
        _count: { select: { articles: true } },
      },
      orderBy: { articles: { _count: "desc" } },
    }),
    db.$queryRaw<
      { day: string; n: bigint }[]
    >`SELECT to_char("publishedAt" + interval '6 hours','YYYY-MM-DD') AS "day",count(*) AS "n" FROM "Article" WHERE status='PUBLISHED' AND "publishedAt" >= ${start} GROUP BY 1`,
    db.dailyView.groupBy({
      by: ["day"],
      where: { day: { gte: new Date(+start + 21600000) } },
      _sum: { count: true },
    }),
    db.article.findMany({
      take: 5,
      orderBy: { updatedAt: "desc" },
      select: { id: true, title: true, status: true, updatedAt: true },
    }),
  ]);
  const [readers, reporters, activeAds] = await Promise.all([
    db.commenter.count(),
    db.user.count({
      where: { roleId: { in: ["reporter", "district"] }, active: true },
    }),
    db.block.count({
      where: {
        kind: "ads",
        active: true,
        AND: [
          { OR: [{ starts: null }, { starts: { lte: new Date() } }] },
          { OR: [{ ends: null }, { ends: { gt: new Date() } }] },
        ],
      },
    }),
  ]);
  const days = Array.from({ length: range }, (_, i) => {
    const day = new Date(+start + i * 86400000 + 21600000),
      key = day.toISOString().slice(0, 10);
    return {
      label: dateBN(day),
      articles: Number(pubDays.find((d) => d.day === key)?.n || 0),
      views:
        viewDays.find((d) => d.day.toISOString().startsWith(key))?._sum.count ||
        0,
    };
  });
  const slices = categories
    .filter((c) => c._count.articles)
    .map((c) => ({ name: c.name, value: c._count.articles }));
  const chart = slices.slice(0, 5);
  if (slices.length > 5)
    chart.push({
      name: "অন্যান্য",
      value: slices.slice(5).reduce((a, b) => a + b.value, 0),
    });
  return (
    <>
      <div className="mb-5 flex items-center justify-between gap-3 compact:flex-wrap">
        <div>
          <h1 className="text-[clamp(25px,2.4vw,36px)] font-[650]">
            নিউজরুম ওভারভিউ
          </h1>
          <p className="text-[14px] text-news-muted">
            {dateBN(new Date(), true)}
          </p>
        </div>
        {canWrite && (
          <Button asChild>
            <Link href="/dashboard/articles/new">
              <Plus /> Create Article
            </Link>
          </Button>
        )}
      </div>
      <div className="grid grid-cols-4 gap-[15px] tablet:gap-2 compact:grid-cols-2">
        {[
          [Newspaper, "মোট সংবাদ", total, "articles"],
          [Layers, "সংবাদ বিভাগ", catCount, "categories"],
          [Tags, "মোট ট্যাগ", tagCount, "tags"],
          [Eye, "মোট পাঠসংখ্যা", viewSum._sum.views || 0, "articles"],
        ].map(([Icon, title, value, target], i) => {
          const I = Icon as typeof Eye;
          return (
            <Link
              key={i}
              className="rounded-[10px] border border-[#e1e2e6] bg-white shadow-[0_2px_4px_#15162204] px-[18px] py-[15px] tablet:p-3"
              href={"/dashboard/" + target}
            >
              <span className="flex items-center justify-between font-semibold">
                {String(title)}
                <I
                  size={18}
                  className={
                    "box-content rounded-[9px] p-2 " +
                    [
                      "bg-[#fbe9ec] text-[#bd2841]",
                      "bg-[#e9eff9] text-[#526e98]",
                      "bg-[#fbf3de] text-[#997728]",
                      "bg-[#e3f2ed] text-[#34836c]",
                    ][i]
                  }
                />
              </span>
              <b className="block text-[32px] leading-[1.55] font-semibold tabular-nums">
                {bn(Number(value))}
              </b>
              <small className="flex items-center justify-start gap-1 text-[12px] text-[#777]">
                View Details <ArrowUpRight size={12} />
              </small>
            </Link>
          );
        })}
      </div>
      <div className="mt-5 mb-2 flex items-center justify-between gap-3">
        <h2 className="text-[20px] font-semibold">সম্পাদনা ও পাঠক প্রবণতা</h2>
        <div className="my-3 flex flex-wrap items-center gap-2">
          {[7, 30].map((n) => (
            <Link
              className="rounded-[20px] border border-[#e1dedd] bg-[#faf9f8] px-2.5 py-[3px] text-[13px] aria-[current=page]:bg-[#fbecef] aria-[current=page]:text-[#a4122a]"
              aria-current={range === n ? "page" : undefined}
              key={n}
              href={"?days=" + n}
            >
              {n} Days
            </Link>
          ))}
        </div>
      </div>
      <OverviewCharts days={days} categories={chart} />
      <div className="grid grid-cols-3 gap-[15px] tablet:grid-cols-2 phone:block">
        <section className="rounded-[10px] border border-[#e1e2e6] bg-white shadow-[0_2px_4px_#15162204] mb-4 min-w-0 p-[18px] compact:p-3">
          <h3 className="mb-[13px] text-[17px] font-semibold">
            প্রকাশনার অবস্থা
          </h3>
          {Object.entries(labels).map(([s, l]) => (
            <div
              className="flex items-center justify-between gap-2.5 border-t border-[#eee] py-[9px] tabular-nums"
              key={s}
            >
              <span>{l}</span>
              <b>{bn(statuses.find((x) => x.status === s)?._count || 0)}</b>
            </div>
          ))}
        </section>
        <section className="rounded-[10px] border border-[#e1e2e6] bg-white shadow-[0_2px_4px_#15162204] mb-4 min-w-0 p-[18px] compact:p-3">
          <h3 className="mb-[13px] text-[17px] font-semibold">
            প্রতিবেদনের ধরন
          </h3>
          {types.map((s) => (
            <div
              className="flex items-center justify-between gap-2.5 border-t border-[#eee] py-[9px] tabular-nums"
              key={s.type}
            >
              {s.type}
              <b>{bn(s._count)}</b>
            </div>
          ))}
        </section>
        <section className="rounded-[10px] border border-[#e1e2e6] bg-white shadow-[0_2px_4px_#15162204] mb-4 min-w-0 p-[18px] compact:p-3">
          <h3 className="mb-[13px] text-[17px] font-semibold">নিউজরুম ও পাঠক</h3>
          {[
            ["যাচাইকৃত মন্তব্যকারী", readers],
            ["প্রতিবেদক", reporters],
            ["সক্রিয় বিজ্ঞাপন", activeAds],
            ["আজ প্রকাশিত", days.at(-1)?.articles || 0],
          ].map(([l, v]) => (
            <div
              className="flex items-center justify-between gap-2.5 border-t border-[#eee] py-[9px] tabular-nums"
              key={l}
            >
              {l}
              <b>{bn(Number(v))}</b>
            </div>
          ))}
          {authors.map((a) => (
            <div
              className="flex items-center justify-between gap-2.5 border-t border-[#eee] py-[9px] tabular-nums"
              key={a.name}
            >
              {a.name}
              <b>{bn(a._count.articles)}</b>
            </div>
          ))}
        </section>
      </div>
      <section className="rounded-[10px] border border-[#e1e2e6] bg-white shadow-[0_2px_4px_#15162204] mb-4 min-w-0 p-[18px] compact:p-[14px]">
        <h3 className="mb-[13px] text-[17px] font-semibold">সাম্প্রতিক সংবাদ</h3>
        {recent.map((a) => (
          <Link
            className="flex items-center justify-between gap-2.5 border-t border-[#eee] py-[9px] tabular-nums"
            key={a.id}
            href={"/dashboard/articles/" + a.id + "/edit"}
          >
            {a.title}
            <span className="whitespace-nowrap rounded-[20px] border border-[#e1dedd] bg-[#f5f5f6] px-2.5 py-[3px] text-[12px]">
              {labels[a.status]}
            </span>
          </Link>
        ))}
      </section>
    </>
  );
}
