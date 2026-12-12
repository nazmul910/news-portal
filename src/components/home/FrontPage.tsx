import { sectionNews } from "@/server/section-news";
import { blocks, listNews, navigation } from "@/lib/news";
import StoryCard from "./StoryCard";
import NewsRail from "./NewsRail";
import CategorySection from "./CategorySection";
import RegionalSection from "./RegionalSection";
import SectionTitle from "./SectionTitle";
import AdSlot from "@/components/layouts/AdSlot";
export default async function FrontPage() {
  const [latest, popular, sections, cats, selected] = await Promise.all([
    listNews({}, { homepage: true }, 10),
    listNews({ sort: "read" }, {}, 5),
    blocks("sections"),
    navigation(),
    listNews(
      {},
      { homepage: true, OR: [{ selected: true }, { featured: true }] },
      5,
    ),
  ]);
  const lead = latest.rows[0];
  const picks = selected.rows
    .filter((story) => story.id !== lead?.id)
    .slice(0, 4);
  const secondary = latest.rows.filter((s) => s.id !== lead?.id);
  const collections = await Promise.all(
    sections
      .filter(
        (b) => !b.target || cats.some((c) => c.slug === b.target && c.homepage),
      )
      .map(async (b) => ({
        block: b,
        news: await sectionNews(b, cats),
      })),
  );
  return (
    <main className="mx-auto w-full max-w-[1320px] px-[clamp(16px,3.2vw,47px)] compact:px-[15px] pb-[45px]">
      <SectionTitle title="প্রধান সংবাদ" />
      {lead ? (
        <div className="grid grid-cols-[minmax(0,1.85fr)_minmax(0,1fr)_minmax(0,1.03fr)] gap-[22px] tablet:grid-cols-[1.6fr_1fr] compact:grid-cols-[1fr] compact:gap-4">
          <StoryCard priority story={lead} variant="lead" />
          <div className="border-x border-news-line px-5 tablet:border-r-0 tablet:pr-0 compact:grid compact:grid-cols-2 compact:gap-3 compact:border-0 compact:px-0">
            {secondary.slice(0, 2).map((s) => (
              <StoryCard placement="secondary" key={s.id} story={s} />
            ))}
          </div>
          <NewsRail latest={latest.rows} popular={popular.rows} />
        </div>
      ) : (
        <p className="p-9 text-center text-[#666]">এখনও সংবাদ প্রকাশিত হয়নি।</p>
      )}
      <AdSlot placement="home" />
      {secondary.length > 2 && (
        <>
          <SectionTitle
            title={picks.length ? "সম্পাদকের বাছাই" : "আরও সংবাদ"}
            href="/latest"
          />
          <div className="grid grid-cols-4 gap-5 tablet:grid-cols-3 compact:grid-cols-2 compact:gap-[13px]">
            {(picks.length ? picks : secondary.slice(2, 6)).map((s) => (
              <StoryCard placement="grid" key={s.id} story={s} />
            ))}
          </div>
        </>
      )}
      {collections
        .filter(
          (x) =>
            x.news.rows.length ||
            ["advertisement", "newsletter"].includes(x.block.layout),
        )
        .map(({ block, news }) => (
          <CategorySection key={block.id} block={block} stories={news.rows} />
        ))}
      <RegionalSection />
    </main>
  );
}
