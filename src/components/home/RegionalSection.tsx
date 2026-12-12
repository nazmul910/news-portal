import { blocks, listNews } from "@/lib/news";
import RegionalFilter from "@/components/search/RegionalFilter";
import SectionTitle from "./SectionTitle";
import StoryCard from "./StoryCard";
export default async function RegionalSection() {
  const [places, news] = await Promise.all([
    blocks("locations"),
    listNews({}, { region: { not: "" }, homepage: true }, 4),
  ]);
  if (!places.length && !news.rows.length) return null;
  return (
    <section>
      <SectionTitle title="আঞ্চলিক সংবাদ" href="/region" />
      <RegionalFilter places={places} />
      <div className="grid grid-cols-4 gap-5 tablet:grid-cols-3 compact:grid-cols-2 compact:gap-[13px]">
        {news.rows.map((s) => (
          <StoryCard placement="grid" key={s.id} story={s} />
        ))}
      </div>
    </section>
  );
}
