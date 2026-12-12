"use server";
import { Status } from "@prisma/client";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";
export async function changeArticleStatus(ids: string[], status: string) {
  const u = await requireUser("article.publish");
  if (
    !["ARCHIVED", "TRASHED", "DRAFT"].includes(status) ||
    !ids.length ||
    ids.length > 12
  )
    return { error: "নির্বাচন যাচাই করুন।" };
  try {
    await db.$transaction(async (t) => {
      for (const id of new Set(ids)) {
        const a = await t.article.update({
          where: { id },
          data: { status: status as Status },
        });
        await t.revision.create({
          data: {
            articleId: id,
            title: a.title,
            summary: a.summary,
            body: a.body,
            status: a.status,
            editor: u.name,
          },
        });
        await t.audit.create({
          data: { actor: u.name, action: status, subject: a.title },
        });
      }
    });
    revalidatePath("/", "layout");
    return { error: "" };
  } catch {
    return { error: "তালিকা পুনরায় খুলে চেষ্টা করুন।" };
  }
}
