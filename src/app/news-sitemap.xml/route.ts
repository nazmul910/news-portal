import { feed } from "@/server/feeds";
export const dynamic = "force-dynamic";
export function GET() {
  return feed(undefined, true);
}
