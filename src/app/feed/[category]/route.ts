import { feed } from "@/server/feeds";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ category: string }> },
) {
  return feed(decodeURIComponent((await params).category));
}
