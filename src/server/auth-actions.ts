"use server";
import { z } from "zod";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import {
  startSession,
  endSession,
  isSiteAdmin,
  verifyPassword,
  digest,
} from "@/lib/auth";
export async function authenticate(form: FormData) {
  const email = String(form.get("email") || "")
      .trim()
      .toLowerCase(),
    password = String(form.get("password") || "");
  if (
    !z.email().max(254).safeParse(email).success ||
    !password ||
    password.length > 256
  )
    return { error: "ইমেইল ও পাসওয়ার্ড যাচাই করুন।" };
  const ip = (await headers()).get("x-real-ip") || "local";
  const key = digest("login" + email + ip);
  await db.loginAttempt.deleteMany({
    where: { key, since: { lt: new Date(Date.now() - 900000) } },
  });
  const attempt = await db.loginAttempt.upsert({
    where: { key },
    update: { count: { increment: 1 } },
    create: { key },
  });
  if (attempt.count > 10) return { error: "কিছুক্ষণ পরে আবার চেষ্টা করুন।" };
  const user = await db.user.findUnique({ where: { email } });
  const valid = await verifyPassword(
    password,
    user?.password || "00000000000000000000000000000000:" + "00".repeat(64),
  );
  if (!user || !isSiteAdmin(user) || !valid)
    return { error: "ইমেইল অথবা পাসওয়ার্ড সঠিক নয়।" };
  await db.loginAttempt.deleteMany({ where: { key } });
  await startSession(user.id);
  redirect("/dashboard");
}
export async function logout() {
  await endSession();
  redirect("/");
}
