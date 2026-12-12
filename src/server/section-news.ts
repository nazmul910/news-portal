import type { Block } from "@prisma/client";
import { descendants, type Branch } from "@/lib/tree";
import { listNews } from "@/lib/news";
export type SectionQuery = Pick<
  Block,
  "target" | "categorySlugs" | "tagSlugs" | "layout" | "selection" | "limit"
>;
export function sectionNews(b: SectionQuery, cats: Branch[]) {
  return listNews(
    b.target && !b.categorySlugs.length ? { category: b.target } : {},
    {
      homepage: true,
      ...(b.selection.length ? { id: { in: b.selection } } : {}),
      ...(b.categorySlugs.length
        ? {
            categoryId: {
              in: cats
                .filter((c) => b.categorySlugs.includes(c.slug))
                .flatMap((c) => descendants(cats, c.id)),
            },
          }
        : {}),
      ...(b.tagSlugs.length
        ? { tags: { some: { slug: { in: b.tagSlugs }, active: true } } }
        : {}),
      ...(b.layout === "video"
        ? { OR: [{ type: "ভিডিও" }, { video: { not: "" } }] }
        : b.layout === "photos"
          ? { type: "ছবি" }
          : {}),
      ...(["photo-slider", "photos"].includes(b.layout)
        ? { image: { not: "" } }
        : {}),
    },
    Math.max(1, Math.min(12, b.limit)),
  );
}
