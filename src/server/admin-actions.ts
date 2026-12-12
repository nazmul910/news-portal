"use server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { allowed, requireUser, hashPassword } from "@/lib/auth";
import {
  modules,
  isModule,
  permissions,
  blockModules,
  type Module,
} from "@/lib/modules";
import { sectionStyle } from "@/lib/section-style";
import { safeLink, sluggify } from "@/lib/format";
import { descendants } from "@/lib/tree";
const err = (error: unknown) => ({
  error:
    error instanceof Prisma.PrismaClientKnownRequestError
      ? {
          P2002: "এই নাম বা স্লাগ আগে থেকেই আছে।",
          P2003: "এই রেকর্ডটি অন্য তথ্যের সঙ্গে যুক্ত আছে।",
          P2034: "একই সময়ে পরিবর্তন হয়েছে। আবার চেষ্টা করুন।",
        }[error.code] || "পরিবর্তন সংরক্ষণ করা যায়নি।"
      : error instanceof Error && error.name === "Validation"
        ? error.message
        : "তথ্য যাচাই করে আবার চেষ্টা করুন।",
});
function fail(message: string): never {
  const e = new Error(message);
  e.name = "Validation";
  throw e;
}
export async function saveRecord(
  k: Module,
  id: string | undefined,
  f: FormData,
) {
  if (!isModule(k)) return { error: "অজানা বিভাগ" };
  const user = await requireUser(modules[k][1]);
  const s = (n: string) =>
      String(f.get(n) || "")
        .trim()
        .slice(0, n === "body" ? 150000 : 2000),
    check = (n: string) => f.has(n),
    number = (n: string) => Math.max(0, Math.min(99999, Number(s(n)) || 0));
  const name = s("name"),
    title = s("title"),
    slug = sluggify(s("slug") || name || title),
    active = check("active"),
    position = number("position");
  try {
    await db.$transaction(
      async (tx) => {
        if (k === "categories" || k === "tags") {
          if (!name || !slug) fail("নাম ও স্লাগ প্রয়োজন।");
          const base = {
            name,
            slug,
            description: s("description"),
            seoTitle: s("seoTitle"),
            seoDescription: s("seoDescription"),
            active,
            position,
          };
          if (k === "categories") {
            const parentId = s("parentId") || null;
            if (
              parentId &&
              id &&
              descendants(await tx.category.findMany(), id).includes(parentId)
            )
              fail("নিজের অধীন বিভাগকে ঊর্ধ্বতন করা যায় না।");
            if (s("image") && !safeLink(s("image")))
              fail("সঠিক ছবির লিংক দিন।");
            const data = {
              ...base,
              parentId,
              image: s("image"),
              englishName: s("englishName"),
              icon: s("icon"),
              featured: check("featured"),
              navbar: check("navbar"),
              homepage: check("homepage"),
              footer: check("footer"),
            };
            if (id) await tx.category.update({ where: { id }, data });
            else await tx.category.create({ data });
          } else {
            const data = { ...base, trending: check("trending") };
            if (id) await tx.tag.update({ where: { id }, data });
            else await tx.tag.create({ data });
          }
        } else if (k === "users") {
          if (!name || !z.email().safeParse(s("email")).success)
            fail("নাম ও সঠিক ইমেইল দিন।");
          if (
            id === user.id &&
            (!active ||
              s("roleId") !== user.roleId ||
              s("email").toLowerCase() !== user.email)
          )
            fail("নিজের প্রবেশাধিকার বাতিল করা যায় না।");
          if (s("portrait") && !safeLink(s("portrait")))
            fail("সঠিক ছবির URL দিন।");
          const pass = s("password");
          if ((!id || pass) && pass.length < 10)
            fail("পাসওয়ার্ড অন্তত ১০ অক্ষর হতে হবে।");
          const data = {
            name,
            email: s("email").toLowerCase(),
            roleId: s("roleId"),
            bio: s("bio"),
            portrait: s("portrait"),
            designation: s("designation"),
            active,
          };
          if (id) {
            await tx.user.update({
              where: { id },
              data: {
                ...data,
                ...(pass ? { password: await hashPassword(pass) } : {}),
              },
            });
            await tx.session.deleteMany({ where: { userId: id } });
          } else
            await tx.user.create({
              data: { ...data, password: await hashPassword(pass) },
            });
        } else if (k === "roles") {
          if (!name || ["reader", "admin", "super"].includes(id || ""))
            fail("সংরক্ষিত ভূমিকা পরিবর্তন করা যায় না।");
          const selected = f
            .getAll("permissions")
            .map(String)
            .filter((v) => permissions.includes(v));
          const data = { name, permissions: selected };
          if (id) await tx.role.update({ where: { id }, data });
          else
            await tx.role.create({
              data: { ...data, id: crypto.randomUUID() },
            });
        } else if (k === "media" && id) {
          if (!title) fail("শিরোনাম দিন।");
          await tx.media.update({
            where: { id },
            data: {
              title,
              caption: s("caption"),
              alt: s("alt"),
              copyright: s("copyright"),
            },
          });
        } else if (k === "inbox" && id)
          await tx.message.update({
            where: { id },
            data: { approved: check("approved") },
          });
        else if (blockModules.includes(k)) {
          if (!title || !slug) fail("শিরোনাম ও স্লাগ দিন।");
          for (const n of ["link", "image"])
            if (s(n) && !safeLink(s(n)))
              fail("নিরাপদ HTTPS অথবা স্থানীয় লিংক দিন।");
          if (
            (k === "ads" && (!s("image") || !s("link"))) ||
            (k === "menus" && !s("link"))
          )
            fail("প্রয়োজনীয় লিংক দিন।");
          const dt = (n: string) => (s(n) ? new Date(s(n) + "+06:00") : null);
          const starts = dt("starts"),
            ends = dt("ends");
          if (starts && ends && starts >= ends)
            fail("শেষ সময় শুরুর পরে হতে হবে।");
          const parentId = s("parentId") || null;
          if (parentId) {
            const group = await tx.block.findMany({ where: { kind: k } });
            if (
              !group.some((x) => x.id === parentId) ||
              (id &&
                descendants(
                  group.map((x) => ({ ...x, name: x.title })),
                  id,
                ).includes(parentId))
            )
              fail("ঊর্ধ্বতন স্তর সঠিক নয়।");
            if (
              k === "menus" &&
              group.find((x) => x.id === parentId)?.target !== s("target")
            )
              fail("ঊর্ধ্বতন মেনুর অবস্থান একই হতে হবে।");
          }
          const many = (n: string) =>
            [...new Set(f.getAll(n).map(String))].slice(0, 300);
          const data = {
            parentId,
            selection: many("selection"),
            categorySlugs: many("categorySlugs"),
            tagSlugs: many("tagSlugs"),
            device: s("device") || "all",
            advertiser: s("advertiser"),
            campaign: s("campaign"),
            newTab: check("newTab"),
            showMeta: check("showMeta"),
            showSummary: check("showSummary"),
            kind: k,
            title,
            slug:
              k === "settings" && id
                ? (await tx.block.findUniqueOrThrow({ where: { id, kind: k } }))
                    .slug
                : slug,
            body:
              k === "sections"
                ? JSON.stringify(
                    sectionStyle(
                      JSON.stringify({
                        columns: s("columns"),
                        mobileColumns: s("mobileColumns"),
                        surface: s("surface"),
                        divider: s("divider"),
                        viewAll: check("viewAll"),
                      }),
                    ),
                  )
                : s("body"),
            image: s("image"),
            link: s("link"),
            layout: s("layout") || "grid",
            target: s("target"),
            limit: Math.min(12, number("limit") || 4),
            position,
            active,
            starts,
            ends,
          };
          if (id) await tx.block.update({ where: { id, kind: k }, data });
          else await tx.block.create({ data });
        } else fail("এই পরিবর্তন প্রযোজ্য নয়।");
        await tx.audit.create({
          data: {
            actor: user.name,
            action: id ? "সম্পাদনা" : "তৈরি",
            subject: k + " · " + (title || name || id),
          },
        });
      },
      { isolationLevel: "Serializable" },
    );
    revalidatePath("/", "layout");
    return { error: "" };
  } catch (e) {
    return err(e);
  }
}
export async function deleteRecord(k: Module, id: string) {
  if (!isModule(k)) return { error: "অজানা বিভাগ" };
  const u = await requireUser(modules[k][1]);
  try {
    await db.$transaction(
      async (t) => {
        switch (k) {
          case "articles": {
            const a = await t.article.findUniqueOrThrow({ where: { id } });
            if (
              !allowed(u, "article.manage") &&
              (a.authorId !== u.id ||
                !["DRAFT", "CHANGES_REQUESTED"].includes(a.status))
            )
              fail("অনুমতি নেই।");
            await t.article.update({
              where: { id },
              data: { status: "TRASHED" },
            });
            break;
          }
          case "categories": {
            if (
              await t.article.count({ where: { categories: { some: { id } } } })
            )
              fail("আগে সংবাদ অন্য বিভাগে সরান।");
            await t.category.delete({ where: { id } });
            break;
          }
          case "tags":
            await t.tag.delete({ where: { id } });
            break;
          case "users":
            if (id === u.id) fail("নিজের অ্যাকাউন্ট মুছতে পারবেন না।");
            await t.user.update({ where: { id }, data: { active: false } });
            await t.session.deleteMany({ where: { userId: id } });
            break;
          case "roles":
            if (["reader", "super", "admin"].includes(id))
              fail("সংরক্ষিত ভূমিকা।");
            await t.role.delete({ where: { id } });
            break;
          case "inbox":
            await t.message.delete({ where: { id } });
            break;
          case "subscribers":
            await t.subscriber.delete({ where: { email: id } });
            break;
          case "media": {
            const x = await t.media.findUniqueOrThrow({ where: { id } });
            if (
              await t.article.count({
                where: {
                  OR: [
                    { image: x.url },
                    { video: x.url },
                    { body: { contains: x.url } },
                    { gallery: { has: x.url } },
                  ],
                },
              })
            )
              fail("এই মিডিয়া সংবাদে ব্যবহৃত হচ্ছে।");
            const [categories, blocks, profiles] = await Promise.all([
              t.category.count({ where: { image: x.url } }),
              t.block.count({ where: { image: x.url } }),
              t.user.count({ where: { portrait: x.url } }),
            ]);
            if (categories || blocks || profiles)
              fail("এই মিডিয়া সাইটের অন্য অংশে ব্যবহৃত হচ্ছে।");
            await t.media.delete({ where: { id } });
            break;
          }
          default:
            if (!blockModules.includes(k)) fail("পরিবর্তন করা যাবে না।");
            await t.block.delete({ where: { id, kind: k } });
        }
        await t.audit.create({
          data: { actor: u.name, action: "অপসারণ", subject: k + " · " + id },
        });
      },
      { isolationLevel: "Serializable" },
    );
    revalidatePath("/", "layout");
    return { error: "" };
  } catch (e) {
    return err(e);
  }
}
