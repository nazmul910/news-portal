import { PrismaClient } from "@prisma/client";
import { randomBytes, scryptSync } from "node:crypto";
import { readFile } from "node:fs/promises";
import { seedVideos } from "./seed-videos.mjs";
import { seedSliders } from "./seed-sliders.mjs";
const db = new PrismaClient();
const stories = JSON.parse(
  await readFile(
    new URL("../src/data/demo-stories.json", import.meta.url),
    "utf8",
  ),
);
const sections = [
  ["national", "জাতীয়"],
  ["world", "আন্তর্জাতিক"],
  ["economy", "অর্থনীতি"],
  ["sports", "খেলা"],
  ["technology", "প্রযুক্তি"],
  ["culture", "সংস্কৃতি"],
  ["education", "শিক্ষা"],
  ["environment", "পরিবেশ"],
  ["lifestyle", "জীবনযাপন"],
  ["politics", "রাজনীতি"],
  ["dhaka-division", "ঢাকা বিভাগ", "national"],
  ["dhaka", "ঢাকা", "dhaka-division"],
  ["dhanmondi", "ধানমন্ডি", "dhaka"],
  ["cricket", "ক্রিকেট", "sports"],
  ["domestic-cricket", "ঘরোয়া ক্রিকেট", "cricket"],
  ["football", "ফুটবল", "sports"],
  ["bank", "ব্যাংক", "economy"],
];
const topics = {
  "city-life": "নগরজীবন",
  rivers: "নদী",
  agriculture: "কৃষি",
  "small-business": "ক্ষুদ্র উদ্যোগ",
  innovation: "উদ্ভাবন",
  "bangla-books": "বাংলা বই",
  heritage: "ঐতিহ্য",
  youth: "তারুণ্য",
  climate: "জলবায়ু",
  travel: "ভ্রমণ",
  cricket: "ক্রিকেট",
  education: "শিক্ষা",
  science: "বিজ্ঞান",
  environment: "পরিবেশ",
};
const edit = [
  "dashboard",
  "article.write",
  "article.manage",
  "article.publish",
  "taxonomy",
  "media",
  "layout",
  "moderate",
  "analytics",
];
const roles = [
  ["super", "সুপার অ্যাডমিন", ["*"]],
  ["admin", "প্রশাসক", ["*"]],
  ["chief", "প্রধান সম্পাদক", edit],
  ["editor", "সম্পাদক", edit],
  ["sub-editor", "সহসম্পাদক", edit.slice(0, 3)],
  ["reporter", "প্রতিবেদক", ["dashboard", "article.write", "media"]],
  ["district", "জেলা প্রতিবেদক", ["dashboard", "article.write", "media"]],
  ["contributor", "লেখক", ["dashboard", "article.write"]],
  ["photographer", "আলোকচিত্রী", ["dashboard", "media"]],
  ["video-editor", "ভিডিও সম্পাদক", ["dashboard", "article.write", "media"]],
  ["ads", "বিজ্ঞাপন ব্যবস্থাপক", ["dashboard", "ads"]],
  ["seo", "এসইও সম্পাদক", ["dashboard", "taxonomy"]],
  ["moderator", "মডারেটর", ["dashboard", "moderate"]],
  ["reader", "পাঠক", []],
];
const escape = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
try {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase(),
    pass = process.env.ADMIN_PASSWORD;
  if (!email || !pass) throw Error("ADMIN_EMAIL and ADMIN_PASSWORD required");
  await db.$transaction(
    async (tx) => {
      for (const [id, name, permissions] of roles)
        await tx.role.upsert({
          where: { id },
          create: { id, name, permissions },
          update: {},
        });
      const salt = randomBytes(16).toString("hex");
      const admin = await tx.user.upsert({
        where: { email },
        update: {},
        create: {
          email,
          name: process.env.ADMIN_NAME || "ডেমো নিউজ ডেস্ক",
          roleId: "super",
          password: salt + ":" + scryptSync(pass, salt, 64).toString("hex"),
        },
      });
      if (!process.argv.includes("--admin-only")) {
        const cats = new Map();
        for (const [position, [slug, name, parent]] of sections.entries()) {
          const cat = await tx.category.upsert({
            where: { slug },
            update: {},
            create: {
              slug,
              name,
              position,
              parentId: cats.get(parent),
              homepage: !parent,
            },
          });
          cats.set(slug, cat.id);
        }
        for (const [position, [slug, name]] of Object.entries(topics).entries())
          await tx.tag.upsert({
            where: { slug },
            update: {},
            create: { slug, name, position, trending: position < 7 },
          });
        for (const [index, s] of stories.entries()) {
          const publishedAt = new Date(
            Date.now() - (index ? index * 13 : 1) * 3600000,
          );
          const paragraphs = s.body.split(/\n\s*\n/),
            body = paragraphs.map((p) => "<p>" + escape(p) + "</p>").join("\n");
          const contentJson = {
            type: "doc",
            content: paragraphs.map((text) => ({
              type: "paragraph",
              content: [{ type: "text", text }],
            })),
          };
          const seeded = await tx.article.upsert({
            where: { slug: s.slug },
            update: {},
            create: {
              slug: s.slug,
              title: s.title,
              summary: s.summary,
              body,
              contentJson,
              image: s.image,
              categoryId: cats.get(s.categorySlug),
              tags: { connect: s.tags.map((slug) => ({ slug })) },
              authorId: admin.id,
              featured: index === 0,
              breaking: index < 3,
              region: s.categorySlug === "dhaka" ? "ঢাকা" : "",
              status: "PUBLISHED",
              publishedAt,
              createdAt: publishedAt,
              caption: "নমুনা প্রতিবেদনের প্রতীকী ছবি",
              type: index % 4 === 0 ? "ফিচার" : "সংবাদ",
            },
          });
          if (!seeded.contentJson && seeded.body === body)
            await tx.article.update({
              where: { id: seeded.id },
              data: { contentJson, updatedAt: seeded.updatedAt },
            });
        }
        const placeIds = new Map();
        for (const [slug, title, parent] of [
          ["dhaka-division", "ঢাকা বিভাগ"],
          ["chattogram-division", "চট্টগ্রাম বিভাগ"],
          ["khulna-division", "খুলনা বিভাগ"],
          ["rajshahi-division", "রাজশাহী বিভাগ"],
          ["barishal-division", "বরিশাল বিভাগ"],
          ["sylhet-division", "সিলেট বিভাগ"],
          ["rangpur-division", "রংপুর বিভাগ"],
          ["mymensingh-division", "ময়মনসিংহ বিভাগ"],
          ["dhaka", "ঢাকা", "dhaka-division"],
          ["savar", "সাভার", "dhaka"],
          ["gazipur", "গাজীপুর", "dhaka-division"],
        ]) {
          const x = await tx.block.upsert({
            where: { kind_slug: { kind: "locations", slug } },
            update: {},
            create: {
              kind: "locations",
              slug,
              title,
              parentId: placeIds.get(parent),
            },
          });
          placeIds.set(slug, x.id);
        }
        for (const [position, slug] of [
          "national",
          "economy",
          "sports",
          "culture",
          "technology",
          "environment",
          "education",
          "world",
          "lifestyle",
        ].entries()) {
          const title = sections.find((x) => x[0] === slug)[1];
          await tx.block.upsert({
            where: { kind_slug: { kind: "sections", slug } },
            update: {},
            create: {
              kind: "sections",
              slug,
              title,
              target: slug,
              position,
              layout: position % 2 ? "grid" : "lead",
            },
          });
        }
        await seedSliders(tx);
        await seedVideos(tx, admin.id);
        for (const [slug, title, body] of [
          [
            "about",
            "আমাদের সম্পর্কে",
            "DEMO NEWS একটি বাংলা সংবাদপত্র। এই সংস্করণের বীজ প্রতিবেদনের বিষয়বস্তু প্রদর্শনের জন্য রচিত।",
          ],
          [
            "editorial-policy",
            "সম্পাদকীয় নীতি",
            "প্রকাশের আগে তথ্য যাচাই, উৎস উল্লেখ এবং ভুল হলে সংশোধন আমাদের সম্পাদনা প্রক্রিয়ার অংশ।",
          ],
          [
            "privacy-policy",
            "গোপনীয়তা নীতি",
            "মন্তব্যের আগে পাঠকের ইমেইল যাচাই করা হয়। অনুমোদিত মন্তব্যের সঙ্গে ইমেইল ঠিকানা প্রকাশিত হয়।",
          ],
        ])
          await tx.block.upsert({
            where: { kind_slug: { kind: "pages", slug } },
            update: {},
            create: { kind: "pages", slug, title, body },
          });
      }
      for (const [slug, title, body] of [
        ["contact-info", "যোগাযোগের তথ্য", ""],
        ["publisher", "সম্পাদক ও প্রকাশক", ""],
        ["description", "পরিচিতি", ""],
        ["ticker", "শিরোনাম বার", ""],
        ["topics", "আলোচিত বিষয়", ""],
        ["newsletter", "নিউজলেটার ফর্ম", ""],
        ["comments", "পাঠকের মন্তব্য"],
      ])
        await tx.block.upsert({
          where: { kind_slug: { kind: "settings", slug } },
          update: {},
          create: { kind: "settings", slug, title, body: body || "" },
        });
    },
    { timeout: 120000 },
  );
  console.log(
    process.argv.includes("--admin-only")
      ? "Admin setup complete."
      : "Seed complete: " +
          (stories.length + 6) +
          " demo articles, " +
          sections.length +
          " categories, " +
          Object.keys(topics).length +
          " tags.",
  );
} finally {
  await db.$disconnect();
}
