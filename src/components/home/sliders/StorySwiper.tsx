"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Swiper, SwiperSlide, type SwiperClass } from "swiper/react";
import { A11y, Autoplay } from "swiper/modules";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { bn } from "@/lib/format";
import type { Story } from "@/lib/news";
import SlideStory, {
  type SliderVariant,
  type StoryDisplay,
} from "./SlideStory";
import "swiper/css";
import "swiper/css/a11y";
import { cn } from "@/lib/utils";

const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)");
function subscribeMotion(listener: () => void) {
  const query = reducedMotion();
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}

export default function StorySwiper({
  stories,
  title,
  variant,
  columns = 4,
  mobileColumns = 1,
  ...display
}: StoryDisplay & {
  stories: Story[];
  title: string;
  variant: SliderVariant;
  columns?: number;
  mobileColumns?: number;
}) {
  const [swiper, setSwiper] = useState<SwiperClass | null>(null);
  const [active, setActive] = useState(0);
  const [locked, setLocked] = useState(false);
  const [paused, setPaused] = useState(false);
  const cards = variant === "cards";
  const gallery = variant === "gallery";
  const controlClass = cn(
    "pointer-events-auto grid cursor-pointer place-items-center bg-[#121212]/79 text-white hover:bg-[#161616] focus-visible:outline-[3px] focus-visible:outline-offset-[-3px] focus-visible:outline-[#00a7d6]",
    gallery
      ? "size-9 rounded-full [&_svg]:size-[17px]"
      : "size-[42px] [&_svg]:size-[21px]",
    cards ? "rounded-[2px]" : "rounded-full slider-mobile:size-9",
  );
  const many = stories.length > 1;
  const reduce = useSyncExternalStore(
    subscribeMotion,
    () => reducedMotion().matches,
    () => true,
  );
  useEffect(() => {
    if (!swiper || swiper.destroyed || !gallery || !many) return;
    let visible = false;
    const update = () => {
      if (swiper.destroyed) return;
      if (visible && !reduce && !paused && !document.hidden) {
        if (!swiper.autoplay.running) swiper.autoplay.start();
      } else if (swiper.autoplay.running) swiper.autoplay.stop();
    };
    update();
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        update();
      },
      { threshold: 0.2 },
    );
    observer.observe(swiper.el);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      if (!swiper.destroyed) swiper.autoplay.stop();
    };
  }, [swiper, paused, gallery, many, reduce]);

  return (
    <div
      className={"story-swiper relative isolate min-w-0 swiper-" + variant}
      role="region"
      aria-label={title}
      onFocusCapture={(event) => {
        if (gallery && event.target.closest(".swiper-slide")) setPaused(true);
      }}
      onKeyDown={(event) => {
        if (
          !swiper ||
          !many ||
          locked ||
          event.altKey ||
          event.ctrlKey ||
          event.metaKey
        )
          return;
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
          event.preventDefault();
          if (gallery) setPaused(true);
          if (event.key === "ArrowRight") swiper.slideNext();
          else swiper.slidePrev();
        }
      }}
    >
      <Swiper
        className="w-full"
        modules={[A11y, Autoplay]}
        slidesPerView={cards ? 1.17 : 1}
        spaceBetween={cards ? 14 : 0}
        breakpointsBase="container"
        breakpoints={
          cards
            ? {
                440: { slidesPerView: mobileColumns + 0.15, spaceBetween: 16 },
                680: {
                  slidesPerView: Math.min(columns, 3) + 0.18,
                  spaceBetween: 18,
                },
                1020: { slidesPerView: columns + 0.22, spaceBetween: 22 },
              }
            : undefined
        }
        rewind={many}
        watchOverflow
        watchSlidesProgress
        speed={reduce ? 0 : 420}
        a11y={{
          containerRoleDescriptionMessage: "স্লাইডার",
          itemRoleDescriptionMessage: "স্লাইড",
          slideLabelMessage: "{{index}} / {{slidesLength}}",
        }}
        autoplay={
          gallery
            ? { enabled: false, delay: 6000, disableOnInteraction: false }
            : false
        }
        onSwiper={(instance) => {
          setSwiper(instance);
          setLocked(instance.isLocked);
        }}
        onSlideChange={(instance) => setActive(instance.activeIndex)}
        onTouchStart={() => {
          if (gallery) setPaused(true);
        }}
        onLock={() => setLocked(true)}
        onUnlock={() => setLocked(false)}
        onAutoplayTimeLeft={(instance, _time, remaining) => {
          instance.el.parentElement?.style.setProperty(
            "--slide-progress",
            String(1 - remaining),
          );
        }}
      >
        {stories.map((story) => (
          <SwiperSlide key={story.id} className={cards ? "h-auto!" : undefined}>
            <SlideStory story={story} variant={variant} {...display} />
          </SwiperSlide>
        ))}
      </Swiper>
      {many && !locked && (
        <>
          {gallery && (
            <>
              <span className="photo-counter absolute top-[14px] left-3 z-2 inline-flex items-center justify-center rounded-[20px] bg-black/68 px-3 py-0.5 text-white tabular-nums">
                {bn(active + 1)} / {bn(stories.length)}
              </span>
              <span
                className="photo-progress pointer-events-none absolute inset-x-0 top-0 z-2 h-[3px] origin-left scale-x-[var(--slide-progress,0)] bg-news-red motion-reduce:hidden"
                aria-hidden="true"
              />
            </>
          )}
          <div
            className={cn(
              "slider-controls pointer-events-none absolute z-2 flex items-center justify-between",
              gallery
                ? "top-3 right-3 gap-1.5"
                : cards
                  ? "inset-0"
                  : "inset-x-0 top-0 bottom-9 px-2.5 slider-mobile:top-3 slider-mobile:right-0.5 slider-mobile:bottom-auto slider-mobile:left-auto slider-mobile:gap-1",
            )}
          >
            <button
              type="button"
              className={controlClass}
              aria-label="আগের স্লাইড"
              onClick={() => {
                if (gallery) setPaused(true);
                swiper?.slidePrev();
              }}
            >
              <ChevronLeft />
            </button>
            {gallery && (
              <button
                type="button"
                className={cn(
                  controlClass,
                  "slide-playback motion-reduce:hidden",
                )}
                aria-label={paused ? "স্লাইড চালু করুন" : "স্লাইড থামান"}
                onClick={() => setPaused(!paused)}
              >
                {paused ? <Play /> : <Pause />}
              </button>
            )}
            <button
              type="button"
              className={controlClass}
              aria-label="পরের স্লাইড"
              onClick={() => {
                if (gallery) setPaused(true);
                swiper?.slideNext();
              }}
            >
              <ChevronRight />
            </button>
          </div>
          {variant === "feature" && (
            <div className="slider-dots flex min-h-9 flex-wrap justify-center">
              {stories.map((story, i) => (
                <button
                  type="button"
                  className="grid h-9 w-[23px] cursor-pointer place-items-center before:block before:size-[9px] before:rounded-full before:bg-[#9c9c9c] aria-[current=true]:before:bg-news-red focus-visible:outline-[3px] focus-visible:outline-offset-[-3px] focus-visible:outline-[#00a7d6]"
                  key={story.id}
                  aria-label={bn(i + 1) + " নম্বর স্লাইড"}
                  aria-current={i === active ? "true" : undefined}
                  onClick={() => swiper?.slideTo(i)}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
