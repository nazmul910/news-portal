import NewsImage from "@/components/common/NewsImage";
import Link from "next/link";
import { Clock3, Play } from "lucide-react";
import type { Story } from "@/lib/news";
import { cn } from "@/lib/utils";
import PublicationTime from "@/components/common/PublicationTime";
export default function StoryCard({
  story,
  variant = "card",
  placement = "standalone",
  imageRight = false,
  priority = false,
  showSummary = false,
  showMeta = true,
}: {
  showSummary?: boolean;
  showMeta?: boolean;
  story: Story;
  placement?: "standalone" | "secondary" | "grid" | "listing";
  variant?: "lead" | "card" | "horizontal";
  imageRight?: boolean;
  priority?: boolean;
}) {
  const horizontal = variant === "horizontal";
  const lead = variant === "lead";
  const grid = placement === "grid" || placement === "listing";
  const secondary = placement === "secondary";
  return (
    <article
      className={cn(
        "story min-w-0",
        horizontal &&
          (imageRight
            ? "grid grid-cols-[1fr_120px] gap-3"
            : "grid grid-cols-[120px_1fr] gap-3"),
        grid && "border-b border-news-line pb-[14px]",
        placement === "grid" && "tablet:nth-4:hidden compact:nth-4:block",
        secondary &&
          "not-first:mt-[14px] not-first:border-t not-first:border-news-line not-first:pt-[15px] compact:not-first:m-0 compact:not-first:border-0 compact:not-first:p-0",
      )}
    >
      <Link
        className={cn(
          "group/picture relative block overflow-hidden bg-[#e5e3df]",
          lead
            ? "aspect-[1.55] compact:aspect-[1.7]"
            : secondary
              ? "aspect-[2.15] compact:aspect-[1.5]"
              : "aspect-[1.83]",
          imageRight && "order-2",
        )}
        href={"/news/" + story.slug}
        aria-label={story.video ? "ভিডিও দেখুন · " + story.title : story.title}
      >
        {story.image && (
          <NewsImage
            className="size-full object-cover transition-transform duration-[350ms] ease-[ease] group-hover/picture:scale-[1.035]"
            src={story.image}
            alt={story.title}
            priority={priority}
            sizes={
              variant === "lead" ? "(max-width:760px) 100vw, 600px" : undefined
            }
          />
        )}
        {story.video && (
          <span
            className="absolute top-2.5 left-2.5 grid size-[34px] place-items-center rounded-full bg-news-red text-white"
            aria-hidden="true"
          >
            <Play size={16} fill="currentColor" />
          </span>
        )}
      </Link>
      <div className="pt-2.5">
        <Link
          className="mb-1.5 flex items-center gap-1.5 text-[14px] leading-[1.4] font-semibold text-news-red in-[.surface-dark]:text-[#f0a8b5]"
          href={"/category/" + story.category.slug}
        >
          <span className="size-[5px] bg-news-red" />
          {story.category.name}
        </Link>
        <h2
          className={cn(
            "font-news-serif leading-[1.45] font-bold",
            lead
              ? "text-[clamp(26px,2.8vw,43px)] leading-[1.42]"
              : secondary
                ? "text-[clamp(18px,1.45vw,23px)]"
                : grid
                  ? "text-[21px] compact:text-[18px]"
                  : "text-[clamp(18px,1.55vw,24px)]",
          )}
        >
          <Link href={"/news/" + story.slug}>{story.title}</Link>
        </h2>
        {(variant === "lead" || showSummary) && (
          <p
            className={
              lead
                ? "my-[9px] text-[18px] leading-[1.7] text-[#555]"
                : undefined
            }
          >
            {story.summary}
          </p>
        )}
        {showMeta && (
          <small className="mt-[7px] flex items-center gap-[5px] text-[13px] text-news-muted in-[.surface-dark]:text-[#f0a8b5]">
            <Clock3 size={12} />
            {story.publishedAt && <PublicationTime value={story.publishedAt} />}
          </small>
        )}
      </div>
    </article>
  );
}
