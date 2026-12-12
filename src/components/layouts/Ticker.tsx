"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Radio } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Ticker({
  rows,
}: {
  rows: { slug: string; title: string }[];
}) {
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const count = rows.length;
  const story = rows[index % count];

  useEffect(() => {
    if (count < 2 || hovered || focused) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: ReturnType<typeof setInterval> | undefined;
    function updateRotation() {
      clearInterval(timer);
      if (!motion.matches && !document.hidden) {
        timer = setInterval(() => setIndex((n) => (n + 1) % count), 8000);
      }
    }
    updateRotation();
    motion.addEventListener("change", updateRotation);
    document.addEventListener("visibilitychange", updateRotation);
    return () => {
      clearInterval(timer);
      motion.removeEventListener("change", updateRotation);
      document.removeEventListener("visibilitychange", updateRotation);
    };
  }, [count, hovered, focused]);

  if (!story) return null;
  const controlClass =
    "size-8 rounded-full border border-news-line bg-white text-news-ink hover:border-news-red/40 hover:bg-red-50 hover:text-news-red [&_svg]:size-4";
  return (
    <div className="mx-auto w-full max-w-[1320px] px-[clamp(16px,3.2vw,47px)] compact:px-[15px]">
      <section
        aria-label="শিরোনাম"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget))
            setFocused(false);
        }}
        className="flex min-h-[54px] items-center gap-4 rounded-lg border border-news-line border-l-[3px] border-l-news-red bg-white px-3 py-2 compact:gap-2 compact:px-2"
      >
        <strong className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-red-50 px-2.5 py-1.5 text-[15px] leading-none font-semibold text-news-red phone:gap-1 phone:px-1.5">
          <Radio size={16} aria-hidden="true" /> শিরোনাম
        </strong>
        <Link
          className="min-w-0 flex-1 truncate font-news-serif text-[17px] leading-[1.55] font-semibold hover:text-news-red compact:line-clamp-2 compact:text-[15px] compact:whitespace-normal"
          href={"/news/" + story.slug}
          title={story.title}
        >
          {story.title}
        </Link>
        {count > 1 && (
          <div className="flex shrink-0 items-center gap-1.5 border-l border-news-line pl-3 compact:gap-1 compact:border-0 compact:pl-0">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={controlClass}
              aria-label="আগের শিরোনাম"
              onClick={() => setIndex((n) => (n + count - 1) % count)}
            >
              <ChevronLeft />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={controlClass}
              aria-label="পরের শিরোনাম"
              onClick={() => setIndex((n) => (n + 1) % count)}
            >
              <ChevronRight />
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}
