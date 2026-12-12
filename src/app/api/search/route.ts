import { listNews } from "@/lib/news";
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.trim();
  if (!q || q.length < 2) return Response.json([]);
  const { rows } = await listNews({ q }, {}, 5);
  return Response.json(rows.map(({ title, slug }) => ({ title, slug })));
}
