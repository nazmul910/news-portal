import { listNews } from "@/lib/news";
import Ticker from "./Ticker";
export default async function EditionTicker() {
  const { rows } = await listNews(
    {},
    {
      breaking: true,
      AND: [
        {
          OR: [{ breakingStart: null }, { breakingStart: { lte: new Date() } }],
        },
        { OR: [{ breakingEnd: null }, { breakingEnd: { gt: new Date() } }] },
      ],
    },
    6,
  );
  return rows.length ? (
    <Ticker rows={rows.map(({ slug, title }) => ({ slug, title }))} />
  ) : null;
}
