"use server";
import { safeLink } from "@/lib/format";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { sendMail } from "./mail";
import { throttle } from "./rate-limit";
import { db } from "@/lib/db";
import { requireUser, viewer } from "@/lib/auth";
import { visible } from "@/lib/news";
export async function subscribe(f: FormData) {
  const email = String(f.get("email") || "")
    .trim()
    .toLowerCase();
  if (!z.email().max(254).safeParse(email).success)
    return { error: "সঠিক ইমেইল দিন।" };
  if (!(await throttle("newsletter", 6)))
    return { error: "একটু পরে চেষ্টা করুন।" };
  const sub = await db.subscriber.upsert({
    where: { email },
    update: {},
    create: { email },
  });
  if (process.env.SMTP_HOST && process.env.APP_URL) {
    try {
      await sendMail(
        email,
        "DEMO NEWS নিউজলেটার",
        "সাবস্ক্রিপশন বাতিল করতে এই ব্যক্তিগত লিংক ব্যবহার করুন। " +
          new URL("/unsubscribe?token=" + sub.token, process.env.APP_URL),
      );
    } catch {
      return { error: "সাবস্ক্রিপশন সংরক্ষিত হয়েছে, ইমেইল পাঠানো যায়নি।" };
    }
  }
  return { error: "" };
}
export async function unsubscribe(token: string) {
  await db.subscriber.deleteMany({ where: { token } });
  return { error: "" };
}
export async function message(
  kind: string,
  articleId: string | undefined,
  f: FormData,
) {
  if (!["contact", "correction", "submit-news", "advertise"].includes(kind))
    return { error: "বার্তার ধরন সঠিক নয়।" };
  if (!(await throttle("message"))) return { error: "কিছুক্ষণ পরে চেষ্টা করুন।" };
  const user = await viewer();
  const data = {
    name: user?.name || String(f.get("name") || ""),
    email: user?.email || String(f.get("email") || ""),
    body: String(f.get("body") || "").trim(),
  };
  if (
    !z
      .object({
        name: z.string().min(1).max(100),
        email: z.email().max(254),
        body: z.string().min(5).max(12000),
      })
      .safeParse(data).success
  )
    return { error: "নাম, ইমেইল ও বার্তা যাচাই করুন।" };
  if (
    articleId &&
    !(await db.article.findFirst({
      where: { AND: [await visible(), { id: articleId }] },
      select: { id: true },
    }))
  )
    return { error: "সংবাদ পাওয়া যায়নি।" };
  await db.message.create({ data: { ...data, kind, articleId } });
  return { error: "" };
}
export async function toggleBookmark(id: string) {
  const u = await requireUser();
  if (
    !(await db.article.findFirst({
      where: { AND: [await visible(), { id }] },
      select: { id: true },
    }))
  )
    return { error: "সংবাদ পাওয়া যায়নি।" };
  const where = { userId_articleId: { userId: u.id, articleId: id } },
    old = await db.bookmark.findUnique({ where });
  if (old) await db.bookmark.deleteMany({ where: where.userId_articleId });
  else
    await db.bookmark.upsert({
      where,
      update: {},
      create: where.userId_articleId,
    });
  revalidatePath("/account");
  return { error: "", saved: !old };
}
export async function recordRead(id: string) {
  const user = await viewer(),
    day = new Date(new Date(Date.now() + 21600000).toISOString().slice(0, 10));
  const visibleWhere = await visible();
  await db.$transaction(async (t) => {
    const article = await t.article.findFirst({
      where: { AND: [visibleWhere, { id }] },
      select: { id: true },
    });
    if (!article) return;
    // Reading a story must not change its editorial revision timestamp.
    const changed =
      await t.$executeRaw`UPDATE "Article" SET views=views+1 WHERE id=${id} AND status='PUBLISHED'`;
    if (!changed) return;
    await t.dailyView.upsert({
      where: { day_articleId: { day, articleId: id } },
      create: { day, articleId: id, count: 1 },
      update: { count: { increment: 1 } },
    });
    if (user)
      await t.history.upsert({
        where: { userId_articleId: { userId: user.id, articleId: id } },
        update: { updatedAt: new Date() },
        create: { userId: user.id, articleId: id },
      });
  });
}
export async function updateProfile(f: FormData) {
  const u = await requireUser(),
    name = String(f.get("name") || "").trim();
  if (!name || name.length > 100) return { error: "সঠিক নাম দিন।" };
  const portrait = f.has("portrait")
    ? String(f.get("portrait") || "").trim()
    : undefined;
  if (portrait && (portrait.length > 2000 || !safeLink(portrait)))
    return { error: "ছবির সঠিক লিংক দিন।" };
  await db.user.update({ where: { id: u.id }, data: { name, portrait } });
  revalidatePath("/dashboard", "layout");
  revalidatePath("/account");
  return { error: "" };
}
