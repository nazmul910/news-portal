"use server";
import { randomBytes, randomInt } from "node:crypto";
import { cookies } from "next/headers";
import { z } from "zod";
import { digest, sessionCookieOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { visible } from "@/lib/news";
import { commentCookie, verifiedCommentEmail } from "./comment-session";
import { sendMail } from "./mail";
import { throttle, withinLimit } from "./rate-limit";

async function commentsOpen(articleId: string) {
  const [article, setting] = await Promise.all([
    db.article.findFirst({
      where: { AND: [await visible(), { id: articleId, comments: true }] },
      select: { id: true },
    }),
    db.block.findUnique({
      where: { kind_slug: { kind: "settings", slug: "comments" } },
      select: { active: true },
    }),
  ]);
  return !!article && setting?.active !== false;
}

export async function sendCommentCode(articleId: string, address: string) {
  const email = address.trim().toLowerCase();
  if (!z.email().max(254).safeParse(email).success)
    return { error: "সঠিক ইমেইল ঠিকানা দিন।" };
  if (!(await commentsOpen(articleId)))
    return { error: "এই সংবাদে মন্তব্য বন্ধ আছে।" };
  if (!(await throttle("comment-code", 20, 600_000)))
    return { error: "অনেকবার চেষ্টা করা হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।" };
  if (!(await withinLimit("comment-resend:" + email, 1, 60_000)))
    return { error: "নতুন কোডের জন্য এক মিনিট অপেক্ষা করুন।" };
  if (!(await withinLimit("comment-hour:" + email, 5, 3_600_000)))
    return {
      error: "এই ইমেইলে কয়েকবার কোড পাঠানো হয়েছে। এক ঘণ্টা পরে চেষ্টা করুন।",
    };

  const token = randomBytes(32).toString("base64url");
  const code = randomInt(0, 1_000_000).toString().padStart(6, "0");
  const data = {
    challenge: digest(token),
    codeHash: digest(token + ":" + code),
    expires: new Date(Date.now() + 600_000),
    attempts: 0,
  };
  const now = new Date();
  await db.$transaction([
    db.commentCode.deleteMany({ where: { expires: { lte: now } } }),
    db.commentSession.deleteMany({ where: { expires: { lte: now } } }),
    db.commentCode.upsert({
      where: { email },
      create: { email, ...data },
      update: data,
    }),
  ]);
  try {
    await sendMail(
      email,
      "DEMO NEWS মন্তব্যের যাচাই কোড",
      "আপনার যাচাই কোড " + code + "। কোডটি ১০ মিনিটের জন্য কার্যকর।",
    );
  } catch {
    await db.commentCode.deleteMany({ where: { challenge: data.challenge } });
    return { error: "ইমেইলে কোড পাঠানো যায়নি। এক মিনিট পরে আবার চেষ্টা করুন।" };
  }
  return { error: "", token, email };
}

export async function verifyCommentCode(token: string, code: string) {
  const invalid = {
    error: "কোডটি ভুল অথবা মেয়াদ শেষ হয়েছে। প্রয়োজনে নতুন কোড নিন।",
  };
  if (!/^[A-Za-z0-9_-]{43}$/.test(token) || !/^\d{6}$/.test(code))
    return invalid;
  const challenge = digest(token);
  const sessionToken = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + 86_400_000);
  const email = await db.$transaction(async (tx) => {
    // Claim an attempt before checking the code so concurrent attempts share the same limit.
    const claimed = await tx.commentCode.updateMany({
      where: { challenge, attempts: { lt: 5 }, expires: { gt: new Date() } },
      data: { attempts: { increment: 1 } },
    });
    if (!claimed.count) return null;
    const record = await tx.commentCode.findUniqueOrThrow({
      where: { challenge },
    });
    if (record.codeHash !== digest(token + ":" + code)) return null;
    await tx.commentCode.delete({ where: { challenge } });
    await tx.commenter.upsert({
      where: { email: record.email },
      create: { email: record.email },
      update: {},
    });
    await tx.commentSession.create({
      data: { token: digest(sessionToken), email: record.email, expires },
    });
    return record.email;
  });
  if (!email) return invalid;
  (await cookies()).set(
    commentCookie,
    sessionToken,
    sessionCookieOptions(expires),
  );
  return { error: "", email };
}

export async function clearCommentEmail() {
  const jar = await cookies();
  const token = jar.get(commentCookie)?.value;
  if (token)
    await db.commentSession.deleteMany({ where: { token: digest(token) } });
  jar.delete(commentCookie);
}

export async function submitComment(
  articleId: string,
  displayedEmail: string,
  text: string,
) {
  const email = await verifiedCommentEmail();
  if (!email || email !== displayedEmail)
    return { error: "মন্তব্য পাঠাতে ইমেইলটি আবার যাচাই করুন।", verify: true };
  const body = text.trim();
  if (body.length < 5 || body.length > 12_000)
    return { error: "মন্তব্য ৫ থেকে ১২,০০০ অক্ষরের মধ্যে লিখুন।" };
  if (!(await commentsOpen(articleId)))
    return { error: "এই সংবাদে মন্তব্য বন্ধ আছে।" };
  if (!(await withinLimit("comment-post:" + email, 6, 60_000)))
    return { error: "কিছুক্ষণ পরে আবার মন্তব্য করুন।" };
  await db.message.create({
    data: {
      kind: "comment",
      name: "",
      email,
      verifiedEmail: email,
      body,
      articleId,
    },
  });
  return { error: "" };
}
