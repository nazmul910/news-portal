import { listNews } from "@/lib/news";
const xml = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export async function feed(category?: string, news = false) {
  const base = process.env.APP_URL || "http://localhost:3000",
    rows = (
      await listNews(
        category ? { category } : {},
        news
          ? {
              noindex: false,
              publishedAt: { gte: new Date(Date.now() - 172800000) },
            }
          : {},
        news ? 1000 : 50,
      )
    ).rows;
  const link = (s: string) => xml(base + "/news/" + encodeURIComponent(s));
  const content = news
    ? '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">' +
      rows
        .map(
          (a) =>
            "<url><loc>" +
            link(a.slug) +
            "</loc><news:news><news:publication><news:name>DEMO NEWS</news:name><news:language>bn</news:language></news:publication><news:publication_date>" +
            a.publishedAt?.toISOString() +
            "</news:publication_date><news:title>" +
            xml(a.title) +
            "</news:title></news:news></url>",
        )
        .join("") +
      "</urlset>"
    : '<rss version="2.0"><channel><title>DEMO NEWS</title><link>' +
      xml(base) +
      "</link><description>বাংলা সংবাদ</description>" +
      rows
        .map(
          (a) =>
            "<item><title>" +
            xml(a.title) +
            "</title><description>" +
            xml(a.summary) +
            "</description><link>" +
            link(a.slug) +
            "</link><guid>" +
            link(a.slug) +
            "</guid><pubDate>" +
            a.publishedAt?.toUTCString() +
            "</pubDate></item>",
        )
        .join("") +
      "</channel></rss>";
  return new Response('<?xml version="1.0" encoding="UTF-8"?>' + content, {
    headers: {
      "Content-Type": news
        ? "application/xml; charset=utf-8"
        : "application/rss+xml; charset=utf-8",
    },
  });
}
