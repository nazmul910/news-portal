"use server";
import { db } from "@/lib/db";
import {
  requireUser,
  verifyPassword,
  hashPassword,
  endSession,
} from "@/lib/auth";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
export async function preferences(f: FormData) {
  const u = await requireUser(),
    cats = f.getAll("categories").map(String),
    tags = f.getAll("tags").map(String);
  await db.$transaction(async (t) => {
    const followsCategories = (
        await t.category.findMany({
          where: { id: { in: cats }, active: true },
          select: { id: true },
        })
      ).map((x) => x.id),
      followsTags = (
        await t.tag.findMany({
          where: { id: { in: tags }, active: true },
          select: { id: true },
        })
      ).map((x) => x.id);
    await t.user.update({
      where: { id: u.id },
      data: {
        followsCategories,
        followsTags,
        notifications: f.has("notifications"),
      },
    });
    if (f.has("newsletter"))
      await t.subscriber.upsert({
        where: { email: u.email },
        update: {},
        create: { email: u.email },
      });
    else await t.subscriber.deleteMany({ where: { email: u.email } });
  });
  revalidatePath("/account");
  return { error: "" };
}
export async function passwordChange(f: FormData) {
  const user = await requireUser();
  const u = await db.user.findUniqueOrThrow({ where: { id: user.id } }),
    p = String(f.get("new") || "");
  if (
    p.length < 10 ||
    p.length > 256 ||
    !(await verifyPassword(
      String(f.get("old") || "").slice(0, 256),
      u.password,
    ))
  )
    return { error: "পাসওয়ার্ড যাচাই করুন।" };
  await db.$transaction([
    db.user.update({
      where: { id: u.id },
      data: { password: await hashPassword(p) },
    }),
    db.session.deleteMany({ where: { userId: u.id } }),
  ]);
  await endSession();
  redirect("/login");
}
export async function deleteAccount(f: FormData) {
  const user = await requireUser(),
    u = await db.user.findUniqueOrThrow({ where: { id: user.id } });
  if (
    u.roleId !== "reader" ||
    !(await verifyPassword(
      String(f.get("old") || "").slice(0, 256),
      u.password,
    ))
  )
    return { error: "অ্যাকাউন্ট যাচাই করা যায়নি।" };
  await db.$transaction([
    db.message.deleteMany({ where: { email: u.email } }),
    db.subscriber.deleteMany({ where: { email: u.email } }),
    db.user.delete({ where: { id: u.id } }),
  ]);
  await endSession();
  redirect("/");
}
