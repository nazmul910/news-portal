import "server-only";
import { db } from "@/lib/db";
import { allowed, type Viewer } from "@/lib/auth";
import { descendants } from "@/lib/tree";
import {
  labels,
  pageSize,
  pageNumber,
  type Params,
  dateBN,
} from "@/lib/format";
import { type Module, type Row } from "@/lib/modules";
import { Prisma, Status } from "@prisma/client";
export async function managementRows(k: Module, p: Params, user: Viewer) {
  const page = pageNumber(p.page),
    skip = (page - 1) * pageSize,
    take = pageSize,
    q = p.q?.trim() || "",
    text = { contains: q, mode: "insensitive" as const };
  const direction = p.order === "za" ? ("desc" as const) : ("asc" as const),
    sort = !!p.order;
  const when = (x: string | undefined, end = false) => {
    if (!x || !/^\d{4}-\d{2}-\d{2}$/.test(x)) return undefined;
    const d = new Date(x + (end ? "T23:59:59.999+06:00" : "T00:00:00+06:00"));
    return Number.isFinite(+d) ? d : undefined;
  };
  let rows: Row[] = [],
    total = 0;
  switch (k) {
    case "articles": {
      const cats = p.category ? await db.category.findMany() : [];
      const where: Prisma.ArticleWhereInput = {
        ...(allowed(user, "article.manage") ? {} : { authorId: user.id }),
        ...(p.category
          ? {
              categoryId: {
                in: descendants(
                  cats,
                  cats.find((x) => x.slug === p.category)?.id || "-",
                ),
              },
            }
          : {}),
        ...(p.tab === "mine" ? { authorId: user.id } : {}),
        createdAt: { gte: when(p.from), lte: when(p.to, true) },
        status:
          p.status && Object.hasOwn(Status, p.status)
            ? (p.status as Status)
            : p.tab && Object.hasOwn(Status, p.tab)
              ? (p.tab as Status)
              : { not: "TRASHED" },
        OR: [
          { title: text },
          { category: { name: text } },
          { author: { name: text } },
        ],
      };
      const [r, n] = await Promise.all([
        db.article.findMany({
          where,
          skip,
          take,
          orderBy: sort
            ? [{ title: direction }, { id: "asc" }]
            : where.status === "PUBLISHED"
              ? [{ publishedAt: "desc" }, { id: "asc" }]
              : [{ updatedAt: "desc" }, { id: "asc" }],
          include: { category: true, author: { select: { name: true } } },
        }),
        db.article.count({ where }),
      ]);
      total = n;
      rows = r.map((a) => ({
        id: a.id,
        title: a.title,
        slug: a.slug,
        detail: a.author.name,
        status: labels[a.status],
        date: dateBN(a.publishedAt || a.createdAt),
        publishedAt:
          a.status === "PUBLISHED" ? a.publishedAt?.toISOString() : undefined,
        count: a.views,
        image: a.image,
        category: a.category.name,
        link: a.status === "PUBLISHED" ? "/news/" + a.slug : undefined,
      }));
      break;
    }
    case "categories": {
      const where = { name: text };
      const [r, n] = await Promise.all([
        db.category.findMany({
          where,
          skip,
          take,
          orderBy: sort
            ? { name: direction }
            : [{ position: "asc" }, { name: "asc" }],
          include: {
            parent: true,
            _count: { select: { articles: true, children: true } },
          },
        }),
        db.category.count({ where }),
      ]);
      total = n;
      rows = r.map((c) => ({
        id: c.id,
        title: c.name,
        slug: c.slug,
        detail: c.parent?.name || "মূল বিভাগ",
        count: c._count.articles,
        status: c.active ? "সক্রিয়" : "নিষ্ক্রিয়",
        date: dateBN(c.updatedAt),
        link: "/category/" + c.slug,
      }));
      break;
    }
    case "tags": {
      const where = { name: text };
      const [r, n] = await Promise.all([
        db.tag.findMany({
          where,
          skip,
          take,
          orderBy: sort ? { name: direction } : { position: "asc" },
          include: { _count: { select: { articles: true } } },
        }),
        db.tag.count({ where }),
      ]);
      total = n;
      rows = r.map((t) => ({
        id: t.id,
        title: t.name,
        slug: t.slug,
        detail: t.description || t.slug,
        count: t._count.articles,
        status: t.trending ? "আলোচিত" : t.active ? "সক্রিয়" : "নিষ্ক্রিয়",
        date: dateBN(t.updatedAt),
        link: "/tag/" + t.slug,
      }));
      break;
    }
    case "media": {
      const where = { title: text };
      const [r, n] = await Promise.all([
        db.media.findMany({
          where,
          skip,
          take,
          orderBy: sort ? { title: direction } : { createdAt: "desc" },
        }),
        db.media.count({ where }),
      ]);
      total = n;
      rows = r.map((x) => ({
        id: x.id,
        title: x.title,
        detail: x.caption,
        status: x.type,
        image: x.type === "image" ? x.url : "",
        link: x.url,
        date: dateBN(x.createdAt),
      }));
      break;
    }
    case "users": {
      const where = { OR: [{ name: text }, { email: text }] };
      const [r, n] = await Promise.all([
        db.user.findMany({
          where,
          skip,
          take,
          orderBy: { name: direction },
          select: {
            id: true,
            name: true,
            email: true,
            role: { select: { name: true } },
            createdAt: true,
            active: true,
          },
        }),
        db.user.count({ where }),
      ]);
      total = n;
      rows = r.map((x) => ({
        id: x.id,
        title: x.name,
        detail: x.email,
        status: x.role.name,
        date: dateBN(x.createdAt),
      }));
      break;
    }
    case "roles": {
      const where = { name: text };
      const [r, n] = await Promise.all([
        db.role.findMany({
          where,
          skip,
          take,
          orderBy: { name: direction },
          include: { _count: { select: { users: true } } },
        }),
        db.role.count({ where }),
      ]);
      total = n;
      rows = r.map((x) => ({
        id: x.id,
        title: x.name,
        detail: x.permissions.join(", "),
        count: x._count.users,
      }));
      break;
    }
    case "inbox": {
      const where = { OR: [{ body: text }, { email: text }] };
      const [r, n] = await Promise.all([
        db.message.findMany({
          where,
          skip,
          take,
          orderBy: sort ? { body: direction } : { createdAt: "desc" },
        }),
        db.message.count({ where }),
      ]);
      total = n;
      rows = r.map((x) => ({
        id: x.id,
        title: x.body,
        detail: [x.name, x.email].filter(Boolean).join(" · "),
        status: x.approved ? "অনুমোদিত" : x.kind,
        date: dateBN(x.createdAt),
      }));
      break;
    }
    case "commenters": {
      const where = { email: text };
      const [readers, count] = await Promise.all([
        db.commenter.findMany({
          where,
          skip,
          take,
          orderBy: sort
            ? { email: direction }
            : [{ verifiedAt: "desc" }, { email: "asc" }],
          select: {
            email: true,
            verifiedAt: true,
            _count: { select: { comments: true } },
          },
        }),
        db.commenter.count({ where }),
      ]);
      total = count;
      rows = readers.map((reader) => ({
        id: reader.email,
        title: reader.email,
        date: dateBN(reader.verifiedAt),
        detail: "মন্তব্যকারী",
        status: "ইমেইল যাচাইকৃত",
        count: reader._count.comments,
      }));
      break;
    }
    case "subscribers": {
      const where = { email: text };
      const [r, n] = await Promise.all([
        db.subscriber.findMany({
          where,
          skip,
          take,
          orderBy: sort ? { email: direction } : { createdAt: "desc" },
        }),
        db.subscriber.count({ where }),
      ]);
      total = n;
      rows = r.map((x) => ({
        id: x.email,
        title: x.email,
        detail: "নিউজলেটার",
        date: dateBN(x.createdAt),
      }));
      break;
    }
    case "audit": {
      const where = {
        OR: [{ subject: text }, { actor: text }, { action: text }],
      };
      const [r, n] = await Promise.all([
        db.audit.findMany({
          where,
          skip,
          take,
          orderBy: sort ? { subject: direction } : { createdAt: "desc" },
        }),
        db.audit.count({ where }),
      ]);
      total = n;
      rows = r.map((x) => ({
        id: x.id,
        title: x.subject,
        detail: x.actor,
        status: x.action,
        date: dateBN(x.createdAt),
      }));
      break;
    }
    default: {
      const where = {
        kind: k,
        title: text,
        ...(k === "settings" && {
          slug: { notIn: ["edition", "registration", "header-login"] },
        }),
      };
      const [r, n] = await Promise.all([
        db.block.findMany({
          where,
          skip,
          take,
          orderBy: sort
            ? { title: direction }
            : [{ position: "asc" }, { id: "asc" }],
        }),
        db.block.count({ where }),
      ]);
      total = n;
      rows = r.map((x) => ({
        id: x.id,
        title: x.title,
        detail:
          k === "ads" ? x.target + " · ক্লিক " + x.clicks : x.target || x.slug,
        count: k === "ads" ? x.impressions : x.position,
        status: x.active ? "সক্রিয়" : "নিষ্ক্রিয়",
        date: dateBN(x.updatedAt),
      }));
    }
  }
  return { rows, total, page };
}
