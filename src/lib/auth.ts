import "server-only";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "./db";
const derive = promisify(scrypt);
export const digest = (s: string) =>
  createHash("sha256").update(s).digest("hex");
export async function hashPassword(pass: string) {
  const salt = randomBytes(16).toString("hex");
  return (
    salt + ":" + ((await derive(pass, salt, 64)) as Buffer).toString("hex")
  );
}
export async function verifyPassword(pass: string, encoded: string) {
  const [salt, hex] = encoded.split(":");
  const actual = (await derive(pass, salt, 64)) as Buffer;
  const expected = Buffer.from(hex, "hex");
  return expected.length === actual.length && timingSafeEqual(actual, expected);
}
export function isSiteAdmin(user: {
  active: boolean;
  email: string;
  roleId: string;
}) {
  return (
    user.active &&
    ["super", "admin"].includes(user.roleId) &&
    user.email === process.env.ADMIN_EMAIL?.trim().toLowerCase()
  );
}
const cookieName = "demu_session";
export async function startSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + 604800000);
  await db.session.create({ data: { token: digest(token), userId, expires } });
  (await cookies()).set(cookieName, token, sessionCookieOptions(expires));
}
export function sessionCookieOptions(expires: Date) {
  return {
    httpOnly: true,
    secure:
      process.env.NODE_ENV === "production" &&
      !process.env.APP_URL?.startsWith("http://localhost"),
    sameSite: "lax" as const,
    path: "/",
    expires,
  };
}
export async function endSession() {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (token) await db.session.deleteMany({ where: { token: digest(token) } });
  jar.delete(cookieName);
}
export const viewer = cache(async () => {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return null;
  const sess = await db.session.findUnique({
    where: { token: digest(token) },
    select: {
      expires: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          portrait: true,
          active: true,
          roleId: true,
          role: { select: { name: true, permissions: true } },
        },
      },
    },
  });
  return sess && sess.expires > new Date() && isSiteAdmin(sess.user)
    ? sess.user
    : null;
});
export type Viewer = NonNullable<Awaited<ReturnType<typeof viewer>>>;
export function allowed(user: Viewer, perm: string) {
  return (
    user.role.permissions.includes("*") || user.role.permissions.includes(perm)
  );
}
export async function requireUser(permission?: string) {
  const u = await viewer();
  if (!u) redirect("/login");
  if (permission && !allowed(u, permission)) redirect("/");
  return u;
}
