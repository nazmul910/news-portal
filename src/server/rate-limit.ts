import "server-only";
import { headers } from "next/headers";
import { digest } from "@/lib/auth";
import { db } from "@/lib/db";

export async function withinLimit(
  bucket: string,
  limit: number,
  windowMs: number,
) {
  const key = digest(bucket);
  await db.loginAttempt.deleteMany({
    where: { key, since: { lt: new Date(Date.now() - windowMs) } },
  });
  const attempt = await db.loginAttempt.upsert({
    where: { key },
    create: { key },
    update: { count: { increment: 1 } },
  });
  return attempt.count <= limit;
}

export async function throttle(group: string, limit = 12, windowMs = 60_000) {
  const ip = (await headers()).get("x-real-ip") || "local";
  return withinLimit(group + ":" + ip, limit, windowMs);
}
