import { db } from "@/lib/db";
import { allowed, requireUser } from "@/lib/auth";
import { notFound } from "next/navigation";
import ArticleEditor from "./ArticleEditor";
export default async function ArticleWorkspace({ id }: { id?: string }) {
  const u = await requireUser("article.write");
  const [article, cats, tags, media] = await Promise.all([
    id
      ? db.article.findUnique({
          where: { id },
          include: {
            coauthors: { select: { id: true } },
            liveUpdates: {
              orderBy: { createdAt: "desc" },
              select: { id: true, title: true, body: true },
            },
            categories: { select: { id: true } },
            tags: { select: { id: true } },
            revisions: {
              take: 15,
              orderBy: { createdAt: "desc" },
              select: {
                id: true,
                body: true,
                title: true,
                summary: true,
                editor: true,
                createdAt: true,
                note: true,
              },
            },
          },
        })
      : null,
    db.category.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, parentId: true, slug: true },
    }),
    db.tag.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    db.media.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      select: { id: true, title: true, type: true, url: true },
    }),
  ]);
  if (
    id &&
    (!article || (!allowed(u, "article.manage") && article.authorId !== u.id))
  )
    notFound();
  return (
    <ArticleEditor
      article={
        article
          ? {
              ...article,
              coauthors: article.coauthors.map((x) => x.id),
              version: article.updatedAt.toISOString(),
              breakingStart: article.breakingStart
                ? new Date(+article.breakingStart + 21600000)
                    .toISOString()
                    .slice(0, 16)
                : "",
              breakingEnd: article.breakingEnd
                ? new Date(+article.breakingEnd + 21600000)
                    .toISOString()
                    .slice(0, 16)
                : "",
              schedule: article.publishedAt
                ? new Date(+article.publishedAt + 21600000)
                    .toISOString()
                    .slice(0, 16)
                : "",
              tags: article.tags.map((x) => x.id),
              categories: article.categories.map((x) => x.id),
              revisions: article.revisions.map((x) => ({
                ...x,
                date: x.createdAt.toLocaleDateString("bn-BD"),
              })),
            }
          : null
      }
      authors={await db.user.findMany({
        where: { active: true, roleId: { not: "reader" } },
        select: { id: true, name: true },
        orderBy: { name: "asc" },
      })}
      manageTags={allowed(u, "taxonomy")}
      upload={allowed(u, "media")}
      places={await db.block.findMany({
        where: { kind: "locations", active: true },
        select: { title: true },
      })}
      cats={cats}
      tags={tags}
      media={media}
      publish={allowed(u, "article.publish")}
    />
  );
}
