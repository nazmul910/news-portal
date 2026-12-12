import { sameOrigin } from "@/lib/origin";
import { db } from "@/lib/db";
import { safeLink } from "@/lib/format";
async function increment(id: string, click: boolean) {
  const now = new Date();
  return db.$transaction(async (t) => {
    const ad = await t.block.findFirst({
      where: {
        id,
        kind: "ads",
        active: true,
        AND: [
          { OR: [{ starts: null }, { starts: { lte: now } }] },
          { OR: [{ ends: null }, { ends: { gt: now } }] },
        ],
      },
    });
    if (!ad || !safeLink(ad.link)) return null;
    await t.block.update({
      where: { id },
      data: click
        ? { clicks: { increment: 1 } }
        : { impressions: { increment: 1 } },
    });
    return ad.link;
  });
}
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const link = await increment((await params).id, true);
  return link
    ? Response.redirect(new URL(link, req.url), 302)
    : new Response(null, { status: 404 });
}
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!sameOrigin(req)) return new Response(null, { status: 403 });
  const link = await increment((await params).id, false);
  return new Response(null, { status: link ? 204 : 404 });
}
