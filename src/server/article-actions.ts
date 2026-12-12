"use server";
import { Prisma, Status } from "@prisma/client";
import sanitize from "sanitize-html";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { allowed, requireUser } from "@/lib/auth";
import {
  safeLink,
  sluggify,
  types,
  videoEmbed,
  newsroomVideo,
} from "@/lib/format";
export async function saveArticle(f: FormData) {
  const user = await requireUser("article.write"),
    s = (n: string) => String(f.get(n) || "").trim(),
    id = s("id"),
    oldVersion = s("version");
  const parsed = z
    .object({
      title: z.string().min(2).max(300),
      categoryId: z.string().min(1),
      summary: z.string().max(4000),
      body: z.string().max(500000),
      status: z.enum(Status),
    })
    .safeParse({
      title: s("title"),
      categoryId: s("categoryId"),
      summary: s("summary"),
      body: s("body"),
      status: s("status"),
    });
  if (!parsed.success)
    return { error: "শিরোনাম, বিভাগ ও লেখার দৈর্ঘ্য যাচাই করুন।" };
  const { title, categoryId, summary, status } = parsed.data;
  const body = sanitize(parsed.data.body, {
    allowedTags: [
      ...sanitize.defaults.allowedTags,
      "img",
      "iframe",
      "u",
      "s",
      "mark",
      "video",
    ],
    allowedAttributes: {
      a: ["href"],
      div: ["data-demu-ad"],
      video: ["src", "controls", "preload"],
      p: ["style"],
      h2: ["style"],
      h3: ["style"],
      img: ["src", "alt"],
      iframe: ["src", "title", "allowfullscreen"],
      td: ["colspan", "rowspan"],
      th: ["colspan", "rowspan"],
    },
    allowedSchemes: ["https", "http"],
    allowedIframeHostnames: ["www.youtube-nocookie.com", "www.youtube.com"],
    allowedStyles: { "*": { "text-align": [/^(left|center|right|justify)$/] } },
    exclusiveFilter: (frame) =>
      frame.tag === "video" && !newsroomVideo(frame.attribs.src || ""),
    allowIframeRelativeUrls: false,
    allowProtocolRelative: false,
  });
  let document: Prisma.InputJsonObject | undefined;
  const serialized = s("document");
  if (serialized) {
    try {
      if (serialized.length > 800000) throw Error();
      const raw = JSON.parse(serialized);
      if (raw?.type !== "doc" || !Array.isArray(raw.content)) throw Error();
      document = raw;
    } catch {
      return { error: "সম্পাদক নথি যাচাই করা যায়নি।" };
    }
  }
  if ([s("referenceUrl"), s("canonical")].some((url) => url && !safeLink(url)))
    return { error: "সূত্র ও ক্যানোনিক্যাল লিংক যাচাই করুন।" };
  const gallery = f
    .getAll("gallery")
    .map(String)
    .flatMap((x) => x.split(/\r?\n/))
    .map((x) => x.trim())
    .filter(Boolean);
  if (
    [s("image"), ...gallery].some((v) => v && !safeLink(v)) ||
    (s("video") && !videoEmbed(s("video")) && !newsroomVideo(s("video")))
  )
    return { error: "ছবি বা ভিডিওর লিংক যাচাই করুন।" };
  if (
    ["PUBLISHED", "SCHEDULED", "IN_REVIEW", "APPROVED"].includes(status) &&
    (!summary || !body.replace(/<[^>]+>/g, "").trim())
  )
    return { error: "সারসংক্ষেপ ও মূল লেখা দিন।" };
  const slug = sluggify(s("slug") || title);
  if (!slug) return { error: "স্লাগ দিন।" };
  const scheduled = s("schedule") ? new Date(s("schedule") + "+06:00") : null;
  if (
    status === "SCHEDULED" &&
    (!scheduled || !Number.isFinite(+scheduled) || +scheduled <= Date.now())
  )
    return { error: "প্রকাশের ভবিষ্যৎ সময় নির্বাচন করুন।" };
  try {
    const saved = await db.$transaction(
      async (tx) => {
        const old = id
          ? await tx.article.findUniqueOrThrow({ where: { id } })
          : null;
        if (
          old &&
          !allowed(user, "article.manage") &&
          (old.authorId !== user.id ||
            !["DRAFT", "CHANGES_REQUESTED"].includes(old.status))
        )
          throw Error("denied");
        if (
          !allowed(user, "article.publish") &&
          !["DRAFT", "IN_REVIEW"].includes(status)
        )
          throw Error("denied");
        if (old && old.updatedAt.toISOString() !== oldVersion)
          throw Error("conflict");
        const dt = (n: string) => (s(n) ? new Date(s(n) + "+06:00") : null);
        const data = {
          ...(document ? { contentJson: document } : {}),
          referenceUrl: s("referenceUrl"),
          canonical: s("canonical"),
          subtitle: s("subtitle"),
          source: s("source"),
          credit: s("credit"),
          imageAlt: s("imageAlt"),
          selected: f.has("selected") && allowed(user, "article.publish"),
          homepage: f.has("homepage"),
          comments: f.has("comments"),
          ads: f.has("ads"),
          noindex: f.has("noindex"),
          breakingStart: dt("breakingStart"),
          breakingEnd: dt("breakingEnd"),
          title,
          slug,
          summary,
          categoryId,
          body,
          status,
          image: s("image"),
          caption: s("caption"),
          video: s("video"),
          gallery,
          region: s("region"),
          type: types.includes(s("type")) ? s("type") : types[0],
          featured: f.has("featured") && allowed(user, "article.publish"),
          breaking: f.has("breaking") && allowed(user, "article.publish"),
          seoTitle: s("seoTitle"),
          seoDescription: s("seoDescription"),
          publishedAt:
            status === "SCHEDULED"
              ? scheduled
              : status === "PUBLISHED"
                ? old?.status === "PUBLISHED"
                  ? old.publishedAt
                  : new Date()
                : null,
        };
        const tags = f.getAll("tags").map((v) => ({ id: String(v) })),
          cats = f.getAll("categories").map((v) => ({ id: String(v) }));
        const coauthors = await tx.user.findMany({
          where: {
            id: {
              in: f.getAll("coauthors").map(String),
              not: old?.authorId || user.id,
            },
            roleId: { not: "reader" },
          },
          select: { id: true },
        });
        const a = old
          ? await tx.article.update({
              where: { id, updatedAt: old.updatedAt },
              data: {
                ...data,
                coauthors: { set: coauthors },
                tags: { set: tags },
                categories: { set: cats },
              },
            })
          : await tx.article.create({
              data: {
                ...data,
                authorId: user.id,
                coauthors: { connect: coauthors },
                tags: { connect: tags },
                categories: { connect: cats },
              },
            });
        if (old && old.slug !== slug)
          await tx.slugRedirect.upsert({
            where: { slug: old.slug },
            update: { articleId: a.id },
            create: { slug: old.slug, articleId: a.id },
          });
        await tx.revision.create({
          data: {
            articleId: a.id,
            title,
            summary,
            body,
            editor: user.name,
            status,
            note: s("note").slice(0, 2000),
          },
        });
        await tx.audit.create({
          data: { actor: user.name, action: status, subject: title },
        });
        return a;
      },
      { isolationLevel: "Serializable" },
    );
    revalidatePath("/");
    revalidatePath("/news/" + saved.slug);
    revalidatePath("/dashboard/articles");
    return {
      error: "",
      id: saved.id,
      version: saved.updatedAt.toISOString(),
      slug: saved.slug,
    };
  } catch (e) {
    return {
      error:
        e instanceof Error && e.message === "denied"
          ? "এই প্রকাশনা পরিবর্তনের অনুমতি নেই।"
          : (e instanceof Error && e.message === "conflict") ||
              (e instanceof Prisma.PrismaClientKnownRequestError &&
                ["P2025", "P2034"].includes(e.code))
            ? "অন্য একটি সংস্করণ সংরক্ষিত হয়েছে। পাতা পুনরায় খুলুন।"
            : "সংরক্ষণ হয়নি। স্লাগ ও নির্বাচিত বিভাগ যাচাই করুন।",
    };
  }
}
