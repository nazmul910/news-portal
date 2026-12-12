import { timingSafeEqual, createHash } from "node:crypto";
import { publishDue } from "@/server/scheduler";
import { revalidatePath } from "next/cache";
export async function POST(req: Request) {
  const secret = process.env.CRON_SECRET;
  const hash = (s: string) => createHash("sha256").update(s).digest();
  if (
    !secret ||
    !timingSafeEqual(
      hash(req.headers.get("authorization") || ""),
      hash("Bearer " + secret),
    )
  )
    return new Response(null, { status: 401 });
  const published = await publishDue();
  if (published) revalidatePath("/", "layout");
  return Response.json({ published });
}
