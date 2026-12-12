import { publicationTime } from "../src/lib/publication-time.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, realpath } from "node:fs/promises";
import { ancestors, descendants } from "../src/lib/tree.ts";
import {
  newsroomVideo,
  pageNumber,
  pageSize,
  sluggify,
  videoEmbed,
} from "../src/lib/format.ts";
import { sectionStyle } from "../src/lib/section-style.ts";

test("a parent includes all of its descendants and breadcrumbs retain their order", () => {
  const categories = [
    { id: "country", parentId: null },
    { id: "division", parentId: "country" },
    { id: "district", parentId: "division" },
    { id: "area", parentId: "district" },
    { id: "sports", parentId: null },
  ];
  assert.deepEqual(descendants(categories, "division"), [
    "division",
    "district",
    "area",
  ]);
  assert.deepEqual(
    ancestors(categories, "area").map((row) => row.id),
    ["country", "division", "district", "area"],
  );
});

test("an inconsistent imported hierarchy terminates at the first repeated category", () => {
  const categories = [
    { id: "a", parentId: "b" },
    { id: "b", parentId: "a" },
  ];
  assert.deepEqual(descendants(categories, "a"), ["a", "b"]);
  assert.deepEqual(
    ancestors(categories, "a").map((row) => row.id),
    ["b", "a"],
  );
});

test("news lists use twelve records and normalize invalid page numbers", () => {
  assert.equal(pageSize, 12);
  for (const value of [undefined, "", "0", "-9", "পাতা"])
    assert.equal(pageNumber(value), 1);
  assert.equal(pageNumber("2"), 2);
});

test("Bengali slugs preserve vowel marks and embedded videos use the approved player", () => {
  assert.equal(sluggify(" বাংলা সংবাদ "), "বাংলা-সংবাদ");
  const id = "abcdefghijk";
  for (const url of [
    "https://youtu.be/" + id,
    "https://www.youtube.com/watch?v=" + id,
    "https://youtube.com/shorts/" + id,
  ]) {
    assert.equal(
      videoEmbed(url),
      "https://www.youtube-nocookie.com/embed/" + id,
    );
  }
  assert.equal(videoEmbed("https://example.com/watch?v=" + id), null);
});

test("old section records retain the default desktop and mobile layout", () => {
  assert.deepEqual(sectionStyle(""), {
    columns: "4",
    mobileColumns: "2",
    viewAll: true,
    surface: "paper",
    divider: "double",
  });
  assert.equal(
    sectionStyle('{"surface":"muted","columns":"3","viewAll":false}').viewAll,
    false,
  );
});

test("seed features retain their full-length Bengali text and local editorial images", async () => {
  const data = JSON.parse(
    await readFile(
      new URL("../src/data/demo-stories.json", import.meta.url),
      "utf8",
    ),
  );
  assert.ok(data.length > pageSize);
  assert.equal(new Set(data.map((s) => s.slug)).size, data.length);
  for (const story of data) {
    const lines = story.body.split(/\r?\n/).filter((line) => line.trim());
    assert.ok(
      lines.length >= 50 && lines.length <= 60,
      story.slug + " line count",
    );
    assert.ok(
      story.body.trim().split(/\s+/).length >= 500,
      story.slug + " long-form content",
    );
    assert.ok(
      story.title && story.summary && story.tags.length && story.categorySlug,
    );
    assert.match(story.image, /^\/editorial\/[\w-]+\.webp$/);
    const publicImage = new URL("../public" + story.image, import.meta.url);
    const sourceImage = new URL(
      "../src/assets/home" + story.image,
      import.meta.url,
    );
    assert.equal(await realpath(publicImage), await realpath(sourceImage));
  }
});

test("video seeds have playable local WebM assets, editable copy and permitted media URLs", async () => {
  const stories = JSON.parse(
    await readFile(
      new URL("../src/data/demo-videos.json", import.meta.url),
      "utf8",
    ),
  );
  assert.equal(stories.length, 6);
  for (const story of stories) {
    const url = "/media/videos/" + story.slug + ".webm";
    assert.ok(newsroomVideo(url));
    const data = await readFile(new URL("../public" + url, import.meta.url));
    assert.equal(data.subarray(0, 4).toString("hex"), "1a45dfa3");
    assert.equal(story.chapters.length, 4);
    const text = [
      ...story.context,
      ...story.chapters.map((chapter) => chapter[2]),
    ].join(" ");
    assert.ok(text.trim().split(/\s+/).length >= 300);
  }
  assert.equal(newsroomVideo("/media/videos/../other.webm"), false);
  assert.equal(newsroomVideo("https://unrelated.example/video.mp4"), false);
});

test("publication times advance from minutes to hours to the publication date in Dhaka", () => {
  const published = Date.parse("2026-12-10T20:30:00Z");
  const minute = 60_000;
  for (const [age, label, nextMinute] of [
    [0, "১ মিনিট আগে", 2],
    [minute, "১ মিনিট আগে", 2],
    [2 * minute, "২ মিনিট আগে", 3],
    [60 * minute - 1, "৫৯ মিনিট আগে", 60],
    [60 * minute, "১ ঘণ্টা আগে", 120],
    [120 * minute, "২ ঘণ্টা আগে", 180],
    [1440 * minute - 1, "২৩ ঘণ্টা আগে", 1440],
    [1440 * minute, "১১ ডিসেম্বর, ২০২৬", null],
  ]) {
    assert.deepEqual(publicationTime(published, published + age), {
      label,
      nextChange: nextMinute === null ? null : published + nextMinute * minute,
    });
  }
});
