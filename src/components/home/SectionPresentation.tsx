import type { Block } from "@prisma/client";
import { sectionStyle } from "@/lib/section-style";
import type { Story } from "@/lib/news";
import StoryCard from "./StoryCard";
import SectionTitle from "./SectionTitle";
import StorySwiper from "./sliders/StorySwiper";
import PhotoSection from "./sliders/PhotoSection";

const columnClasses: Record<string, string> = {
  "2": "grid-cols-2",
  "3": "grid-cols-3",
  "4": "grid-cols-4",
  "5": "grid-cols-5",
};

export default function SectionPresentation({
  block,
  stories,
  extra,
}: {
  extra?: React.ReactNode;
  block: Pick<
    Block,
    "body" | "title" | "layout" | "target" | "showMeta" | "showSummary"
  > & { slug?: string };
  stories: Story[];
}) {
  const style = sectionStyle(block.body);
  const display = {
    title: block.title,
    stories,
    showMeta: block.showMeta,
    showSummary: block.showSummary,
  };
  const photoLayout =
    block.layout === "photo-slider" || block.layout === "photos";
  const cardLayout = block.layout === "carousel" || block.layout === "video";
  const horizontal = ["list", "image-left", "image-right"].includes(
    block.layout,
  );
  const columns = horizontal
    ? "grid-cols-[1fr_1fr] compact:grid-cols-[1fr]"
    : block.layout === "grid"
      ? columnClasses[style.columns] +
        (style.mobileColumns === "1"
          ? " compact:grid-cols-1"
          : " compact:grid-cols-2")
      : block.layout === "lead"
        ? "grid-cols-[1.35fr_1fr_1fr_1fr] tablet:grid-cols-3 compact:grid-cols-2"
        : "grid-cols-4 tablet:grid-cols-3 compact:grid-cols-2";
  return (
    <section
      id={block.slug}
      className={
        style.surface === "dark"
          ? "surface-dark mt-[18px] bg-[#1c1c1e] px-[15px] pt-2 pb-4 text-white"
          : style.surface === ""
            ? "mt-[18px] bg-[#f7f6f4] px-[15px] pt-2 pb-4"
            : undefined
      }
    >
      <SectionTitle
        singleRule={style.divider === "single"}
        title={block.title}
        href={
          style.viewAll
            ? block.target
              ? "/category/" + block.target
              : block.layout === "video"
                ? "/videos"
                : block.layout === "photos"
                  ? "/photos"
                  : "/latest"
            : undefined
        }
      />
      {extra ||
        (!stories.length ? (
          <p className="p-9 text-center text-[#666]">
            এই নির্বাচনে প্রকাশিত সংবাদ পাওয়া যায়নি।
          </p>
        ) : photoLayout ? (
          <PhotoSection {...display} />
        ) : cardLayout || block.layout === "feature-slider" ? (
          <StorySwiper
            {...display}
            variant={cardLayout ? "cards" : "feature"}
            columns={Number(style.columns)}
            mobileColumns={Number(style.mobileColumns)}
          />
        ) : (
          <div className={"grid gap-5 compact:gap-[13px] " + columns}>
            {stories.map((s) => (
              <StoryCard
                placement="grid"
                key={s.id}
                story={s}
                showMeta={block.showMeta}
                imageRight={block.layout === "image-right"}
                showSummary={block.showSummary}
                variant={horizontal ? "horizontal" : "card"}
              />
            ))}
          </div>
        ))}
    </section>
  );
}
