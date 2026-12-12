import Pagination from "@/components/common/Pagination";
import PublicationTime from "@/components/common/PublicationTime";
import { normalizeParams, pageSize, pageNumber } from "@/lib/format";
import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser, allowed } from "@/lib/auth";
import { visible } from "@/lib/news";
import LogoutDialog from "./LogoutDialog";
import { Button } from "@/components/ui/button";
import Following from "@/components/account/Following";
import Preferences from "@/components/account/Preferences";
import { navigation, activeTags } from "@/lib/news";
import ProfileForm from "@/components/account/ProfileForm";
export default async function AccountHome({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = normalizeParams(await searchParams);
  const savedPage = pageNumber(params.savedPage);
  const historyPage = pageNumber(params.historyPage);
  const user = await requireUser(),
    where = { userId: user.id, article: await visible() },
    select = {
      article: { select: { title: true, slug: true, publishedAt: true } },
    };
  const [marks, markCount, history, historyCount] = await Promise.all([
    db.bookmark.findMany({
      where,
      select,
      orderBy: [{ article: { publishedAt: "desc" } }, { articleId: "asc" }],
      skip: (savedPage - 1) * pageSize,
      take: pageSize,
    }),
    db.bookmark.count({ where }),
    db.history.findMany({
      where,
      select,
      orderBy: [{ updatedAt: "desc" }, { articleId: "asc" }],
      skip: (historyPage - 1) * pageSize,
      take: pageSize,
    }),
    db.history.count({ where }),
  ]);
  const [cats, tags, prefs, sub] = await Promise.all([
    navigation(),
    activeTags(),
    db.user.findUniqueOrThrow({
      where: { id: user.id },
      select: {
        followsCategories: true,
        followsTags: true,
        notifications: true,
      },
    }),
    db.subscriber.findUnique({
      where: { email: user.email },
      select: { email: true },
    }),
  ]);
  return (
    <main className="mx-auto w-full max-w-[1320px] px-[clamp(16px,3.2vw,47px)] compact:px-[15px] pt-[30px] pb-[50px]">
      <h1 className="my-2.5 font-news-serif text-[clamp(30px,3.6vw,48px)] leading-[1.45] font-bold">
        {user.name}
      </h1>
      {params.access === "denied" && (
        <p className="text-news-red" role="alert">
          আপনার ভূমিকায় ওই পাতায় প্রবেশের অনুমতি নেই।
        </p>
      )}
      <p>{user.email}</p>
      <div className="my-3 flex flex-wrap items-center gap-2">
        {allowed(user, "dashboard") && (
          <Link
            className="rounded-[20px] border border-[#e1dedd] bg-[#faf9f8] px-2.5 py-[3px] text-[13px] aria-[current=page]:bg-[#fbecef] aria-[current=page]:text-[#a4122a]"
            href="/dashboard"
          >
            নিউজরুম
          </Link>
        )}
        <LogoutDialog>
          <Button variant="outline">লগ আউট</Button>
        </LogoutDialog>
      </div>
      <Following
        params={params}
        cats={prefs.followsCategories}
        tags={prefs.followsTags}
        notify={prefs.notifications}
      />
      <ProfileForm name={user.name} />
      <Preferences
        cats={cats}
        tags={tags}
        initial={{ ...prefs, subscribed: !!sub }}
        reader={user.roleId === "reader"}
      />
      {[
        {
          title: "সংরক্ষিত সংবাদ",
          list: marks,
          page: savedPage,
          pageKey: "savedPage",
          total: markCount,
        },
        {
          title: "সম্প্রতি পড়েছেন",
          list: history,
          page: historyPage,
          pageKey: "historyPage",
          total: historyCount,
        },
      ].map(({ title, list, page, pageKey, total }) => (
        <section
          className="rounded-[10px] border border-[#e1e2e6] bg-white shadow-[0_2px_4px_#15162204] mb-4 min-w-0 p-[18px] compact:p-[14px]"
          key={title}
        >
          <h2 className="text-[20px] font-semibold">{title}</h2>
          {list.length ? (
            list.map((x) => (
              <Link
                className="flex items-center justify-between gap-2.5 border-t border-[#eee] py-[9px] tabular-nums"
                key={x.article.slug}
                href={"/news/" + x.article.slug}
              >
                <span>{x.article.title}</span>
                {x.article.publishedAt && (
                  <PublicationTime
                    value={x.article.publishedAt}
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
            pageKey={pageKey}
            params={params}
          />
        </section>
      ))}
    </main>
  );
}
