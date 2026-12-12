import { sectionStyle } from "@/lib/section-style";
import { db } from "@/lib/db";
import { descendants } from "@/lib/tree";
import { type Field, type Module, permissions } from "@/lib/modules";
import { notFound } from "next/navigation";
const options = (pairs: string[]) => pairs.map((v) => ({ value: v, label: v }));
export async function fieldsFor(k: Module, id?: string): Promise<Field[]> {
  const name: Field = { name: "name", label: "নাম", required: true },
    slug: Field = { name: "slug", label: "স্লাগ" },
    desc: Field = { name: "description", label: "বিবরণ", type: "area" },
    active: Field = {
      name: "active",
      label: "সক্রিয়",
      type: "check",
      value: true,
    },
    position: Field = {
      name: "position",
      label: "প্রদর্শনের ক্রম",
      type: "number",
      value: "0",
    };
  let fields: Field[] = [],
    record: Record<string, unknown> | null = null;
  if (k === "categories" || k === "tags") {
    fields = [
      name,
      slug,
      desc,
      { name: "seoTitle", label: "এসইও শিরোনাম" },
      { name: "seoDescription", label: "এসইও বিবরণ" },
      position,
      active,
    ];
    if (k === "categories") {
      const cats = await db.category.findMany({ orderBy: { name: "asc" } });
      const blocked = id ? descendants(cats, id) : [];
      fields.splice(2, 0, {
        name: "parentId",
        label: "ঊর্ধ্বতন বিভাগ",
        type: "select",
        options: [
          { value: "", label: "মূল বিভাগ" },
          ...cats
            .filter((c) => !blocked.includes(c.id))
            .map((c) => ({ value: c.id, label: c.name })),
        ],
      });
      fields.push(
        { name: "image", label: "বিভাগের ছবির URL" },
        ...["navbar", "homepage", "footer"].map((n, i) => ({
          name: n,
          label: ["মেনুতে দেখান", "প্রচ্ছদে দেখান", "ফুটারে দেখান"][i],
          type: "check" as const,
          value: true,
        })),
      );
      if (id) record = await db.category.findUnique({ where: { id } });
    } else {
      fields.push({ name: "trending", label: "আলোচিত বিষয়", type: "check" });
      if (id) record = await db.tag.findUnique({ where: { id } });
    }
  } else if (k === "users") {
    fields = [
      name,
      { name: "email", label: "ইমেইল", required: true },
      {
        name: "password",
        label: id ? "নতুন পাসওয়ার্ড (ঐচ্ছিক)" : "পাসওয়ার্ড",
        type: "password",
        required: !id,
      },
      {
        name: "roleId",
        label: "ভূমিকা",
        type: "select",
        options: (await db.role.findMany({ orderBy: { name: "asc" } })).map(
          (x) => ({ value: x.id, label: x.name }),
        ),
      },
      active,
    ];
    if (id)
      record = await db.user.findUnique({
        where: { id },
        select: {
          name: true,
          email: true,
          roleId: true,
          active: true,
          bio: true,
          portrait: true,
          designation: true,
        },
      });
  } else if (k === "roles") {
    fields = [
      name,
      {
        name: "permissions",
        label: "অনুমতি",
        type: "multi",
        options: options(permissions),
      },
    ];
    if (id) record = await db.role.findUnique({ where: { id } });
  } else if (k === "media") {
    fields = [
      { name: "title", label: "শিরোনাম", required: true },
      { name: "caption", label: "ক্যাপশন", type: "area" },
    ];
    if (id) record = await db.media.findUnique({ where: { id } });
  } else if (k === "inbox") {
    fields = [{ name: "approved", label: "অনুমোদিত", type: "check" }];
    if (id) record = await db.message.findUnique({ where: { id } });
  } else {
    fields = [
      { name: "title", label: "শিরোনাম", required: true },
      slug,
      position,
      active,
    ];
    if (k === "pages")
      fields.push({ name: "body", label: "পাতার বিষয়বস্তু", type: "area" });
    if (k === "sections")
      fields.push(
        {
          name: "target",
          label: "সংবাদ বিভাগ",
          type: "select",
          options: [
            { value: "", label: "সব বিভাগ" },
            ...(await db.category.findMany()).map((x) => ({
              value: x.slug,
              label: x.name,
            })),
          ],
        },
        {
          name: "layout",
          label: "বিন্যাস",
          type: "select",
          options: [
            ...options([
              "grid",
              "lead",
              "list",
              "image-left",
              "image-right",
              "newsletter",
              "advertisement",
            ]),
            { value: "feature-slider", label: "বড় ফিচার স্লাইডার" },
            { value: "carousel", label: "কার্ডের সারি স্লাইডার" },
            { value: "photo-slider", label: "ছবির স্লাইডার ও পাশের কলাম" },
            { value: "video", label: "ভিডিও কার্ড স্লাইডার" },
            { value: "photos", label: "ছবি প্রতিবেদনের স্লাইডার" },
          ],
        },
        { name: "limit", label: "সংবাদের সংখ্যা", type: "number", value: "4" },
      );
    if (k === "menus")
      fields.push(
        { name: "link", label: "লিংক", required: true },
        {
          name: "target",
          label: "অবস্থান",
          type: "select",
          options: options(["primary", "drawer", "footer"]),
        },
      );
    if (k === "ads")
      fields.push(
        { name: "link", label: "গন্তব্য URL", required: true },
        { name: "image", label: "বিজ্ঞাপনের ছবি", required: true },
        {
          name: "target",
          label: "অবস্থান",
          type: "select",
          options: options([
            "header",
            "home",
            "article",
            "inline",
            "footer",
            "category",
            "left",
            "right",
            "mobile",
          ]),
        },
        { name: "starts", label: "শুরু (ঢাকা)", type: "date" },
        { name: "ends", label: "শেষ (ঢাকা)", type: "date" },
      );
    if (k === "locations" || k === "menus") {
      const group = await db.block.findMany({
        where: { kind: k },
        orderBy: { position: "asc" },
      });
      const exclude = id
        ? descendants(
            group.map((x) => ({ ...x, name: x.title })),
            id,
          )
        : [];
      fields.push({
        name: "parentId",
        label: "ঊর্ধ্বতন স্তর",
        type: "select",
        options: [
          { value: "", label: "মূল স্তর" },
          ...group
            .filter((x) => !exclude.includes(x.id))
            .map((x) => ({ value: x.id, label: x.title })),
        ],
      });
    }
    if (k === "menus")
      fields.push({ name: "newTab", label: "নতুন ট্যাবে খুলুন", type: "check" });
    if (k === "sections" || k === "ads") {
      const cats = await db.category.findMany();
      fields.push({
        name: "categorySlugs",
        label: "বিভাগ নির্বাচন",
        type: "multi",
        options: cats.map((x) => ({ value: x.slug, label: x.name })),
      });
    }
    if (k === "sections") {
      const [tags, articles] = await Promise.all([
        db.tag.findMany(),
        db.article.findMany({
          take: 300,
          where: { status: "PUBLISHED" },
          orderBy: { publishedAt: "desc" },
          select: { id: true, title: true },
        }),
      ]);
      fields.push(
        {
          name: "tagSlugs",
          label: "ট্যাগ ফিল্টার",
          type: "multi",
          options: tags.map((x) => ({ value: x.slug, label: x.name })),
        },
        {
          name: "selection",
          label: "ম্যানুয়ালি নির্বাচিত সংবাদ",
          type: "multi",
          options: articles.map((x) => ({ value: x.id, label: x.title })),
        },
        {
          name: "columns",
          label: "ডেস্কটপ কলাম",
          type: "select",
          options: options(["4", "2", "3", "5"]),
        },
        {
          name: "mobileColumns",
          label: "মোবাইল কলাম",
          type: "select",
          options: options(["2", "1"]),
        },
        {
          name: "surface",
          label: "পটভূমি",
          type: "select",
          options: options(["paper", "muted", "dark"]),
        },
        {
          name: "divider",
          label: "বিভাজক",
          type: "select",
          options: options(["double", "single"]),
        },
        { name: "viewAll", label: "সব দেখুন লিংক", type: "check", value: true },
        { name: "showSummary", label: "সারসংক্ষেপ দেখান", type: "check" },
        { name: "showMeta", label: "তারিখ দেখান", type: "check", value: true },
      );
    }
    if (k === "ads") {
      fields.push(
        { name: "advertiser", label: "বিজ্ঞাপনদাতা" },
        { name: "campaign", label: "ক্যাম্পেইন" },
        {
          name: "device",
          label: "ডিভাইস",
          type: "select",
          options: options(["all", "desktop", "mobile"]),
        },
      );
    }
    if (k === "epaper")
      fields.push(
        { name: "image", label: "প্রচ্ছদ ছবির URL" },
        { name: "link", label: "সংস্করণের PDF লিংক", required: true },
      );
    if (k === "assignments")
      fields.push(
        {
          name: "target",
          label: "প্রতিবেদক",
          type: "select",
          options: (
            await db.user.findMany({
              where: { roleId: { not: "reader" }, active: true },
              select: { id: true, name: true },
            })
          ).map((u) => ({ value: u.id, label: u.name })),
        },
        { name: "body", type: "area", label: "দায়িত্বের বিবরণ" },
      );
    if (k === "settings") {
      fields = fields.filter((f) => f.name !== "slug");
      fields.push({ name: "body", label: "মান / বিবরণ", type: "area" });
    }
    if (id) record = await db.block.findFirst({ where: { id, kind: k } });
  }
  if (k === "sections" && record)
    record = { ...record, ...sectionStyle(String(record.body || "")) };
  if (k === "categories")
    fields.push(
      { name: "englishName", label: "ইংরেজি নাম" },
      { name: "icon", label: "বিভাগের প্রতীক" },
      { name: "featured", label: "বিশেষ বিভাগ", type: "check" },
    );
  if (k === "users")
    fields.push(
      { name: "designation", label: "পদবি" },
      { name: "bio", label: "লেখক পরিচিতি", type: "area" },
      { name: "portrait", label: "প্রোফাইল ছবির URL" },
    );
  if (k === "media")
    fields.push(
      { name: "alt", label: "বিকল্প লেখা" },
      { name: "copyright", label: "স্বত্ব" },
    );
  if (id && !record) notFound();
  return fields.map((f) => {
    const v = record?.[f.name];
    return v == null
      ? f
      : {
          ...f,
          value:
            v instanceof Date
              ? new Date(+v + 21600000).toISOString().slice(0, 16)
              : typeof v === "boolean" || Array.isArray(v)
                ? v
                : String(v),
        };
  });
}
