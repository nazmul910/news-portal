import type { Story } from "@/lib/news";
import StorySwiper from "./StorySwiper";
import SlideStory, { type StoryDisplay } from "./SlideStory";

export default function PhotoSection({
  stories,
  title,
  ...display
}: StoryDisplay & {
  stories: Story[];
  title: string;
}) {
  const sideCount = stories.length < 4 ? 0 : Math.min(4, stories.length - 2);
  const split = stories.length - sideCount;
  return (
    <div
      className={
        sideCount
          ? "photo-section has-side grid min-w-0 grid-cols-[minmax(0,1.66fr)_minmax(0,1fr)] gap-[clamp(16px,2vw,30px)] slider-mobile:grid-cols-1"
          : "photo-section min-w-0"
      }
    >
      <StorySwiper
        title={title}
        stories={stories.slice(0, split)}
        variant="gallery"
        {...display}
      />
      {sideCount > 0 && (
        <div className="photo-side grid min-w-0 grid-cols-2 content-start gap-x-[18px] gap-y-[22px]">
          {stories.slice(split).map((story) => (
            <SlideStory
              key={story.id}
              story={story}
              variant="thumbnail"
              {...display}
            />
          ))}
        </div>
      )}
    </div>
  );
}
