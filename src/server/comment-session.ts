import "server-only";
import { cookies } from "next/headers";
import { digest } from "@/lib/auth";
import { db } from "@/lib/db";

export const commentCookie = "demu_comment";
export async function verifiedCommentEmail() {
  const token = (await cookies()).get(commentCookie)?.value;
  if (!token) return null;
  const session = await db.commentSession.findFirst({
    where: { token: digest(token), expires: { gt: new Date() } },
    select: { email: true },
  });
  return session?.email ?? null;
}
