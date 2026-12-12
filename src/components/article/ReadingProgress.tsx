"use client";
import { useEffect, useRef } from "react";
export default function ReadingProgress() {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const body = document.querySelector(".article-grid article");
    if (!body) return;
    function update() {
      const bounds = body!.getBoundingClientRect(),
        fraction = Math.max(
          0,
          Math.min(1, (innerHeight - bounds.top) / bounds.height),
        );
      bar.current?.style.setProperty("--read-progress", String(fraction));
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return (
    <div
      aria-hidden
      ref={bar}
      className="pointer-events-none fixed top-0 left-0 z-[41] h-[3px] w-full origin-left scale-x-[var(--read-progress,0)] bg-news-red"
    />
  );
}
