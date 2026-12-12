import "server-only";
import { cache } from "react";
import { Prisma } from "@prisma/client";
import { db } from "./db";
import { descendants } from "./tree";
import { pageNumber, pageSize, type Params } from "./format";
export const navigation = cache(async () => {
  const all = await db.category.findMany({
    orderBy: [{ position: "asc" }, { name: "asc" }],
  });
  const hidden = new Set(
    all.filter((c) => !c.active).flatMap((c) => descendants(all, c.id)),
  );
  return all.filter((c) => !hidden.has(c.id));
});
export const visible = cache(async (): Promise<Prisma.ArticleWhereInput> => ({
  status: "PUBLISHED",
  publishedAt: { lte: new Date() },
  categoryId: { in: (await navigation()).map((c) => c.id) },
}));
export const cardSelect = {
  id: true,
  slug: true,
  title: true,
  summary: true,
  image: true,
  caption: true,
  video: true,
  category: { select: { id: true, slug: true, name: true } },
  author: { select: { id: true, name: true } },
  publishedAt: true,
  views: true,
  type: true,
  featured: true,
} satisfies Prisma.ArticleSelect;
export type Story = Prisma.ArticleGetPayload<{ select: typeof cardSelect }>;
export async function listNews(
  params: Params = {},
  extra: Prisma.ArticleWhereInput = {},
  size = pageSize,
) {
  const q = params.q?.trim().slice(0, 150),
    page = pageNumber(params.page),
    and: Prisma.ArticleWhereInput[] = [await visible(), extra];
  if (q) {
    const text = { contains: q, mode: "insensitive" as const };
    and.push({
      OR: [
        { title: text },
        { slug: text },
        { category: { englishName: text } },
        { category: { slug: text } },
        { tags: { some: { slug: text, active: true } } },
        { summary: text },
        { body: text },
        { category: { name: text } },
        { author: { name: text } },
        { tags: { some: { name: text, active: true } } },
      ],
    });
  }
  if (params.category) {
    const rows = await navigation(),
      ids = descendants(
        rows,
        rows.find((c) => c.slug === params.category)?.id || "-",
      );
    and.push({
      OR: [
        { categoryId: { in: ids } },
        { categories: { some: { id: { in: ids } } } },
      ],
    });
  }
  if (params.tag)
    and.push({ tags: { some: { slug: params.tag, active: true } } });
  if (params.author)
    and.push({
      OR: [
        { authorId: params.author },
        { coauthors: { some: { id: params.author } } },
      ],
    });
  if (params.type)
    and.push(
      params.type === "ভিডিও"
        ? { OR: [{ type: params.type }, { video: { not: "" } }] }
        : { type: params.type },
    );
  if (params.region) and.push({ region: { contains: params.region } });
  for (const [key, field] of [
    ["from", "gte"],
    ["to", "lte"],
  ]) {
    const v = params[key];
    if (v && /^\d{4}-\d{2}-\d{2}$/.test(v)) {
      const d = new Date(
        v + (key === "to" ? "T23:59:59.999+06:00" : "T00:00:00+06:00"),
      );
      if (Number.isFinite(+d)) and.push({ publishedAt: { [field]: d } });
    }
  }
  const where = { AND: and };
  const orderBy: Prisma.ArticleOrderByWithRelationInput[] =
    params.sort === "read"
      ? [{ views: "desc" }, { publishedAt: "desc" }]
      : [{ publishedAt: params.sort === "old" ? "asc" : "desc" }];
  orderBy.push({ id: "asc" });
  const [rows, total] = await Promise.all([
    db.article.findMany({
      where,
      orderBy,
      select: cardSelect,
      skip: (page - 1) * size,
      take: size,
    }),
    db.article.count({ where }),
  ]);
  return { rows, total, page };
}
export const blocks = cache(async (kind: string) => {
  const now = new Date();
  return db.block.findMany({
    where: {
      kind,
      active: true,
      AND: [
        { OR: [{ starts: null }, { starts: { lte: now } }] },
        { OR: [{ ends: null }, { ends: { gt: now } }] },
      ],
    },
    orderBy: [{ position: "asc" }, { id: "asc" }],
  });
});
export const activeTags = cache(() =>
  db.tag.findMany({
    where: { active: true },
    orderBy: [{ position: "asc" }, { name: "asc" }],
  }),
);
