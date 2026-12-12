import { cache } from "react";
import { notFound, permanentRedirect } from "next/navigation";
import { db } from "@/lib/db";
import { visible } from "@/lib/news";
export const loadArticle = cache(async (slug: string) => {
  const a = await db.article.findFirst({
    where: { AND: [await visible(), { slug }] },
    include: {
      author: { select: { id: true, name: true, designation: true } },
      coauthors: { select: { id: true, name: true } },
      category: true,
      liveUpdates: { orderBy: { createdAt: "desc" }, take: 100 },
      tags: { where: { active: true } },
    },
  });
  if (a) return a;
  const old = await db.slugRedirect.findUnique({ where: { slug } });
  if (old) {
    const current = await db.article.findFirst({
      where: { AND: [await visible(), { id: old.articleId }] },
      select: { slug: true },
    });
    if (current) permanentRedirect("/news/" + current.slug);
  }
  notFound();
});
