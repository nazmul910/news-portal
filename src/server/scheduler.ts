import { db } from "@/lib/db";
export async function publishDue() {
  return db.$transaction(async (t) => {
    const due = await t.article.updateMany({
      where: { status: "SCHEDULED", publishedAt: { lte: new Date() } },
      data: { status: "PUBLISHED" },
    });
    if (due.count)
      await t.audit.create({
        data: {
          actor: "প্রকাশনা সূচি",
          action: "PUBLISHED",
          subject: due.count + "টি নির্ধারিত সংবাদ",
        },
      });
    return due.count;
  });
}
