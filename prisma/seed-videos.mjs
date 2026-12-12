import { readFile } from "node:fs/promises";

const videos = JSON.parse(
  await readFile(
    new URL("../src/data/demo-videos.json", import.meta.url),
    "utf8",
  ),
);
const escapeHtml = (value) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

export async function seedVideos(tx, authorId) {
  for (const [index, story] of videos.entries()) {
    const video = "/media/videos/" + story.slug + ".webm";
    const publishedAt = new Date(Date.now() - (index * 31 + 2) * 60000);
    const sections = story.chapters.map(([heading, , text]) => [
      heading,
      [text],
    ]);
    sections.push(["প্রতিবেদনের প্রেক্ষাপট", story.context]);
    const body = sections
      .map(
        ([heading, paragraphs]) =>
          "<h2>" +
          escapeHtml(heading) +
          "</h2>\n" +
          paragraphs.map((p) => "<p>" + escapeHtml(p) + "</p>").join("\n"),
      )
      .join("\n");
    const content = sections.flatMap(([heading, paragraphs]) => [
      {
        type: "heading",
        attrs: { level: 2 },
        content: [{ type: "text", text: heading }],
      },
      ...paragraphs.map((text) => ({
        type: "paragraph",
        content: [{ type: "text", text }],
      })),
    ]);
    await tx.media.upsert({
      where: { publicId: "demu-local/" + story.slug },
      update: {},
      create: {
        publicId: "demu-local/" + story.slug,
        url: video,
        type: "video",
        title: story.title,
        caption: story.summary,
        copyright: "DEMO NEWS",
      },
    });
    await tx.article.upsert({
      where: { slug: story.slug },
      update: {},
      create: {
        slug: story.slug,
        title: story.title,
        summary: story.summary,
        body,
        contentJson: { type: "doc", content },
        type: "ভিডিও",
        status: "PUBLISHED",
        publishedAt,
        createdAt: publishedAt,
        author: { connect: { id: authorId } },
        category: { connect: { slug: story.categorySlug } },
        tags: { connect: story.tags.map((slug) => ({ slug })) },
        image: story.image,
        imageAlt: story.title,
        video,
        caption: "প্রতীকী চিত্রভিত্তিক ভিডিও প্রতিবেদন",
        source: "ডেমো নিউজ ডেস্ক",
        referenceUrl: "/news/" + story.sourceSlug,
      },
    });
  }
  await tx.block.upsert({
    where: { kind_slug: { kind: "sections", slug: "video-reports" } },
    update: {},
    create: {
      kind: "sections",
      slug: "video-reports",
      title: "ভিডিও সংবাদ",
      layout: "video",
      position: -2,
      limit: 6,
      showSummary: true,
    },
  });
}
