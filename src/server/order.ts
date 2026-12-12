"use server";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
export async function saveOrder(
  kind: "menus" | "sections",
  rows: { id: string; active: boolean }[],
) {
  const u = await requireUser("layout");
  if (
    !["menus", "sections"].includes(kind) ||
    !rows.length ||
    rows.length > 500 ||
    new Set(rows.map((x) => x.id)).size !== rows.length
  )
    return { error: "নির্বাচন যাচাই করুন।" };
  try {
    await db.$transaction(
      async (t) => {
        for (const [position, x] of rows.entries())
          await t.block.update({
            where: { id: x.id, kind },
            data: { position, active: x.active },
          });
        await t.audit.create({
          data: { actor: u.name, action: "বিন্যাস", subject: kind },
        });
      },
      { isolationLevel: "Serializable" },
    );
    revalidatePath("/", "layout");
    return { error: "" };
  } catch {
    return { error: "বিন্যাস সংরক্ষণ হয়নি। তালিকা পুনরায় খুলুন।" };
  }
}
