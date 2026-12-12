"use server";
import { requireUser } from "@/lib/auth";
import { navigation } from "@/lib/news";
import { sectionStyle } from "@/lib/section-style";
import { sectionNews } from "./section-news";
export async function previewSection(form: FormData) {
  await requireUser("layout");
  const string = (key: string) => String(form.get(key) || "").slice(0, 300);
  const many = (key: string) => form.getAll(key).map(String).slice(0, 300);
  const layout = string("layout"),
    target = string("target");
  const body = JSON.stringify(
    sectionStyle(
      JSON.stringify({
        columns: string("columns"),
        mobileColumns: string("mobileColumns"),
        surface: string("surface"),
        divider: string("divider"),
        viewAll: form.has("viewAll"),
      }),
    ),
  );
  const block = {
    title: string("title") || "প্রচ্ছদ বিভাগ",
    target,
    layout,
    body,
    showSummary: form.has("showSummary"),
    showMeta: form.has("showMeta"),
  };
  const result = await sectionNews(
    {
      target,
      layout,
      limit: Math.max(
        1,
        Math.min(12, Math.floor(Number(string("limit")) || 4)),
      ),
      selection: many("selection"),
      tagSlugs: many("tagSlugs"),
      categorySlugs: many("categorySlugs"),
    },
    await navigation(),
  );
  return { block, stories: result.rows };
}
