import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { visible, activeTags, navigation } from "@/lib/news";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.APP_URL || "http://localhost:3000";
  const [stories, cats, tags] = await Promise.all([
    db.article.findMany({
      where: { AND: [await visible(), { noindex: false }] },
      select: { slug: true, updatedAt: true },
    }),
    navigation(),
    activeTags(),
  ]);
  return [
    { url: base },
    ...stories.map((s) => ({
      url: base + "/news/" + s.slug,
      lastModified: s.updatedAt,
    })),
    ...cats.map((s) => ({ url: base + "/category/" + s.slug })),
    ...tags.map((s) => ({ url: base + "/tag/" + s.slug })),
  ];
}
