import NewsImage from "@/components/common/NewsImage";
import PublicationTime from "@/components/common/PublicationTime";
import Link from "next/link";
import { db } from "@/lib/db";
import { viewer } from "@/lib/auth";
import { listNews, navigation } from "@/lib/news";
import { ancestors } from "@/lib/tree";
import { dateBN, bn, videoEmbed } from "@/lib/format";
import Gallery from "@/components/article/Gallery";
import ArticleBody from "./ArticleBody";
import ReadingProgress from "./ReadingProgress";
import ReadingTools from "@/components/article/ReadingTools";
import CommentForm from "./CommentForm";
import { verifiedCommentEmail } from "@/server/comment-session";
import ReaderForm from "@/components/account/ReaderForm";
import StoryCard from "@/components/home/StoryCard";
import AdSlot from "@/components/layouts/AdSlot";
import { loadArticle as load } from "@/server/read-article";
export default async function ArticleDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const a = await load(decodeURIComponent((await params).slug));
  const [u, cats, related, more, comments, setting, commentEmail] =
    await Promise.all([
      viewer(),
      navigation(),
      listNews({ category: a.category.slug }, { id: { not: a.id } }, 4),
      listNews({}, { id: { not: a.id } }, 3),
      db.message.findMany({
        where: { kind: "comment", approved: true, articleId: a.id },
        select: { id: true, name: true, verifiedEmail: true, body: true },
        take: 30,
        orderBy: { createdAt: "desc" },
      }),
      db.block.findUnique({
        where: { kind_slug: { kind: "settings", slug: "comments" } },
      }),
      verifiedCommentEmail(),
    ]);
  const saved = u
    ? !!(await db.bookmark.findUnique({
        where: { userId_articleId: { userId: u.id, articleId: a.id } },
      }))
    : false;
  const embed = videoEmbed(a.video);
  const suggestions = related.rows.length ? related.rows : more.rows;
  return (
    <main className="mx-auto w-full max-w-[1320px] px-[clamp(16px,3.2vw,47px)] compact:px-[15px] pt-[30px] pb-[50px]">
      <ReadingProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "NewsArticle",
            headline: a.title,
            description: a.summary,
            datePublished: a.publishedAt?.toISOString(),
            dateModified: a.updatedAt.toISOString(),
            image: a.image
              ? [
                  new URL(
                    a.image,
                    process.env.APP_URL || "http://localhost:3000",
                  ).href,
                ]
              : [],
            author: { "@type": "Person", name: a.author.name },
            publisher: { "@type": "Organization", name: "DEMO NEWS" },
          }).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: ancestors(cats, a.categoryId).map((c, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: c.name,
              item: new URL(
                "/category/" + c.slug,
                process.env.APP_URL || "http://localhost:3000",
              ).href,
            })),
          }).replace(/</g, "\\u003c"),
        }}
      />
      <div className="text-[14px] text-news-muted">
        <Link href="/">প্রচ্ছদ</Link>
        {ancestors(cats, a.categoryId).map((c) => (
          <span key={c.id}>
            　/　<Link href={"/category/" + c.slug}>{c.name}</Link>
          </span>
        ))}
      </div>
      <div className="article-grid grid grid-cols-[minmax(0,2.7fr)_minmax(220px,1fr)] gap-[5%] compact:grid-cols-[1fr]">
        <article className="min-w-0">
          <span className="mb-1.5 flex items-center gap-1.5 text-[14px] leading-[1.4] font-semibold text-news-red">
            {a.type}
          </span>
          <h1 className="my-2.5 font-news-serif text-[clamp(30px,3.6vw,48px)] leading-[1.45] font-bold">
            {a.title}
          </h1>
          {a.subtitle && <h2>{a.subtitle}</h2>}
          <p className="my-[9px] text-[18px] leading-[1.7] text-[#555]">
            {a.summary}
          </p>
          <div className="[&_small]:text-[14px] [&_small]:text-news-muted my-[18px] grid gap-0.5">
            <Link href={"/author/" + a.authorId}>{a.author.name}</Link>
            {a.author.designation && <small>{a.author.designation}</small>}
            {a.coauthors.map((x) => (
              <Link key={x.id} href={"/author/" + x.id}>
                {x.name}
              </Link>
            ))}
            <small>
              {a.publishedAt && <PublicationTime value={a.publishedAt} />} ·{" "}
              {bn(Math.max(1, Math.ceil(a.body.split(/\s+/).length / 180)))}{" "}
              মিনিট পাঠ
            </small>
          </div>
          {a.publishedAt && +a.updatedAt > +a.publishedAt + 3600000 && (
            <small className="text-[14px] text-news-muted">
              সর্বশেষ হালনাগাদ · {dateBN(a.updatedAt, true)}
            </small>
          )}
          <ReadingTools saved={saved} logged={!!u} title={a.title} id={a.id} />
          {a.image && !a.video && (
            <figure>
              <NewsImage
                priority
                sizes="(max-width:760px) 100vw, 850px"
                width={1280}
                height={853}
                className="aspect-video w-full object-cover"
                src={a.image}
                alt={a.imageAlt || a.title}
              />
              <figcaption className="text-[14px] text-news-muted">
                {a.caption} {a.credit}
              </figcaption>
            </figure>
          )}
          {embed ? (
            <iframe
              className="aspect-video w-full object-cover"
              src={embed}
              title={a.title}
              allowFullScreen
            />
          ) : a.video ? (
            <video
              className="aspect-video w-full object-cover"
              aria-label={a.title}
              controls
              playsInline
              preload="metadata"
              poster={a.image || undefined}
              src={a.video}
            />
          ) : null}
          {a.liveUpdates.map((x) => (
            <section
              className="rounded-[10px] border border-[#e1e2e6] bg-white shadow-[0_2px_4px_#15162204] mb-4 min-w-0 p-[18px] compact:p-[14px]"
              key={x.id}
            >
              <small className="text-[#75777c]">
                {dateBN(x.createdAt, true)}
              </small>
              <h2 className="text-[20px] font-semibold">{x.title}</h2>
              <p>{x.body}</p>
            </section>
          ))}
          <ArticleBody body={a.body} ads={a.ads} category={a.category.slug} />
          {(a.source || a.referenceUrl) && (
            <p>
              উৎস ·{" "}
              {a.referenceUrl ? (
                <a href={a.referenceUrl} rel="noreferrer">
                  {a.source || a.referenceUrl}
                </a>
              ) : (
                a.source
              )}
            </p>
          )}
          <Gallery images={a.gallery} title={a.title} />
          <div className="my-3 flex flex-wrap items-center gap-2">
            {a.tags.map((t) => (
              <Link
                className="rounded-[20px] border border-[#e1dedd] bg-[#faf9f8] px-2.5 py-[3px] text-[13px] aria-[current=page]:bg-[#fbecef] aria-[current=page]:text-[#a4122a]"
                href={"/tag/" + t.slug}
                key={t.id}
              >
                # {t.name}
              </Link>
            ))}
          </div>
          <details className="mt-[14px] border-t border-news-line">
            <summary className="py-2.5 font-semibold">সংশোধন জানান</summary>
            <ReaderForm kind="correction" articleId={a.id} loggedIn={!!u} />
          </details>
          {a.comments && setting?.active !== false && (
            <section
              className="mt-6 border-t border-news-line pt-5"
              aria-labelledby="reader-comments"
            >
              <h2
                id="reader-comments"
                className="font-news-serif text-2xl font-bold"
              >
                পাঠকের মন্তব্য
              </h2>
              <CommentForm
                key={a.id}
                articleId={a.id}
                initialEmail={commentEmail}
              />
              {comments.map((c) => (
                <div className="border-b border-news-line py-3" key={c.id}>
                  <bdi className="break-all text-sm font-semibold">
                    {c.verifiedEmail || c.name}
                  </bdi>
                  <p className="mt-1 whitespace-pre-wrap break-words">
                    {c.body}
                  </p>
                </div>
              ))}
            </section>
          )}
          {suggestions[0] && (
            <Link
              className="my-5 grid border-l-[3px] border-news-red bg-news-soft p-[15px]"
              href={"/news/" + suggestions[0].slug}
            >
              পরবর্তী প্রতিবেদন → <b>{suggestions[0].title}</b>
            </Link>
          )}
        </article>
        <aside className="pt-5 compact:hidden [&_.story]:my-[17px]">
          {a.ads && <AdSlot placement="article" category={a.category.slug} />}
          <h2 className="font-news-serif text-[clamp(23px,2.3vw,31px)] leading-[1.45] font-bold whitespace-nowrap before:mr-2.5 before:inline-block before:h-[0.85em] before:w-[5px] before:bg-news-red">
            আরও পড়ুন
          </h2>
          {suggestions.map((s) => (
            <StoryCard key={s.id} story={s} />
          ))}
        </aside>
      </div>
    </main>
  );
}
