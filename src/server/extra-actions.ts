"use server";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { sluggify } from "@/lib/format";
import { revalidatePath } from "next/cache";
export async function saveLive(
  articleId: string,
  id: string,
  title: string,
  body: string,
) {
  const u = await requireUser("article.publish");
  if (
    !title.trim() ||
    !body.trim() ||
    title.length > 250 ||
    body.length > 10000
  )
    return { error: "শিরোনাম ও বিবরণ যাচাই করুন।" };
  const item = await db.$transaction(async (t) => {
    const a = await t.article.findUniqueOrThrow({ where: { id: articleId } });
    if (a.type !== "লাইভ") return null;
    const data = { articleId, title: title.trim(), body: body.trim() };
    const x = id
      ? await t.liveUpdate.update({ where: { id, articleId }, data })
      : await t.liveUpdate.create({ data });
    await t.audit.create({
      data: { actor: u.name, action: "লাইভ আপডেট", subject: title },
    });
    return { id: x.id, title: x.title, body: x.body };
  });
  revalidatePath("/", "layout");
  return item
    ? { item, error: "" }
    : { error: "প্রথমে সংবাদটি লাইভ ধরনে সংরক্ষণ করুন।" };
}
export async function quickTag(name: string) {
  const u = await requireUser("taxonomy"),
    slug = sluggify(name);
  if (!slug || name.length > 90) return { error: "সঠিক ট্যাগ দিন।" };
  try {
    const x = await db.$transaction(async (t) => {
      const tag = await t.tag.create({
        data: { name: name.trim(), slug },
        select: { id: true, name: true },
      });
      await t.audit.create({
        data: { actor: u.name, action: "ট্যাগ তৈরি", subject: name },
      });
      return tag;
    });
    return { error: "", item: x };
  } catch {
    return { error: "এই ট্যাগ আগে থেকে আছে।" };
  }
}
export async function mergeTags(source: string, target: string) {
  const u = await requireUser("taxonomy");
  if (!source || !target || source === target)
    return { error: "দুটি পৃথক ট্যাগ নির্বাচন করুন।" };
  try {
    await db.$transaction(
      async (t) => {
        const s = await t.tag.findUniqueOrThrow({
          where: { id: source },
          include: { articles: { select: { id: true } } },
        });
        await t.tag.update({
          where: { id: target },
          data: { articles: { connect: s.articles } },
        });
        await t.tag.delete({ where: { id: source } });
        await t.audit.create({
          data: { actor: u.name, action: "ট্যাগ একত্রিত", subject: s.name },
        });
      },
      { isolationLevel: "Serializable" },
    );
    revalidatePath("/", "layout");
    return { error: "" };
  } catch {
    return { error: "ট্যাগ একত্রিত করা যায়নি।" };
  }
}
