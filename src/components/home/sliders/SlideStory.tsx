import Link from "next/link";
import { Camera, Play } from "lucide-react";
import NewsImage from "@/components/common/NewsImage";
import PublicationTime from "@/components/common/PublicationTime";
import type { Story } from "@/lib/news";
import { cn } from "@/lib/utils";

export type SliderVariant = "feature" | "cards" | "gallery";
export type StoryDisplay = { showSummary: boolean; showMeta: boolean };

const slideStyles = {
  feature: {
    image:
      "aspect-[2.68] min-h-[260px] after:absolute after:inset-0 after:bg-[linear-gradient(180deg,transparent_18%,rgb(0_0_0/20%)_40%,rgb(0_0_0/90%)_100%)] slider-mobile:aspect-[1.28] slider-mobile:min-h-[240px]",
    copy: "absolute inset-x-[6.5%] bottom-[6%] text-white slider-mobile:inset-x-4 slider-mobile:bottom-[13px]",
    title: "text-[clamp(23px,2.8vw,38px)] text-balance",
    time: "mt-[9px] text-[#eee]",
  },
  cards: {
    image: "aspect-[1.65]",
    copy: "flex flex-1 flex-col items-center px-4 pt-[15px] pb-[18px] text-center",
    title: "text-[clamp(18px,1.45vw,22px)]",
    time: "mt-auto pt-[14px] text-[#68635e]",
  },
  gallery: {
    image: "aspect-[1.53]",
    copy: "pt-2",
    title: "text-[clamp(22px,2vw,29px)]",
    time: "mt-[9px] text-[#68635e] in-[.surface-dark]:text-[#e3e3e3]",
  },
  thumbnail: {
    image: "aspect-[1.2]",
    copy: "pt-2",
    title: "text-[clamp(17px,1.4vw,21px)]",
    time: "mt-[9px] text-[#68635e] in-[.surface-dark]:text-[#e3e3e3]",
  },
};

export default function SlideStory({
  story,
  variant,
  showSummary,
  showMeta,
}: StoryDisplay & {
  story: Story;
  variant: SliderVariant | "thumbnail";
}) {
  const styles = slideStyles[variant];
  const cards = variant === "cards";
  const feature = variant === "feature";
  const video = Boolean(story.video) || story.type === "ভিডিও";
  const sizes = feature
    ? "(max-width: 1300px) 95vw, 1280px"
    : variant === "gallery"
      ? "(max-width: 720px) 95vw, 760px"
      : "(max-width: 520px) 75vw, 310px";
  return (
    <article
      className={cn(
        "slide-story min-w-0",
        "slide-" + variant,
        cards && "h-full",
      )}
    >
      <Link
        href={"/news/" + story.slug}
        className={cn(
          "relative block text-inherit no-underline focus-visible:outline-[3px] focus-visible:outline-offset-[-3px] focus-visible:outline-[#00a7d6]",
          cards &&
            "flex h-full flex-col overflow-hidden rounded-[5px] bg-[#e6f3fb] text-[#152735]",
        )}
      >
        <div
          className={cn(
            "slide-image relative overflow-hidden bg-[#383332]",
            styles.image,
          )}
        >
          {story.image && (
            <NewsImage
              className="block size-full object-cover"
              src={story.image}
              alt=""
              sizes={sizes}
              width={cards ? 640 : 1280}
            />
          )}
          {(video || variant === "thumbnail") && (
            <span
              className="slide-badge absolute top-2.5 left-2.5 inline-flex size-9 items-center justify-center rounded-full bg-news-red text-white"
              aria-label={video ? "ভিডিও" : "ছবি"}
            >
              {video ? (
                <Play size={18} fill="currentColor" />
              ) : (
                <Camera size={18} />
              )}
            </span>
          )}
          {variant === "gallery" && story.caption && (
            <p className="photo-caption absolute inset-x-0 bottom-0 bg-black/68 px-[14px] py-[7px] text-[15px] leading-[1.5] text-white">
              {story.caption}
            </p>
          )}
        </div>
        <div className={cn("slide-copy", styles.copy)}>
          <h3
            className={cn(
              styles.title,
              "font-news-serif font-bold leading-[1.5]",
            )}
          >
            {story.title}
          </h3>
          {showSummary && variant !== "thumbnail" && (
            <p
              className={cn(
                "mt-[7px] text-[16px] leading-[1.65]",
                feature &&
                  "max-w-[66ch] slider-mobile:line-clamp-2 slider-mobile:text-[15px]",
              )}
            >
              {story.summary}
            </p>
          )}
          {showMeta && story.publishedAt && (
            <PublicationTime
              className={cn("block text-[14px]", styles.time)}
              value={story.publishedAt}
            />
          )}
        </div>
      </Link>
    </article>
  );
}
