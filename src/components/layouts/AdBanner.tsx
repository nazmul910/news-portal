"use client";
import NewsImage from "@/components/common/NewsImage";
import { useEffect, useRef } from "react";
export default function AdBanner({
  id,
  title,
  image,
  device,
}: {
  id: string;
  title: string;
  image: string;
  device: string;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        void fetch("/api/ads/" + id, { method: "POST", keepalive: true });
        observer.disconnect();
      }
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [id]);
  return (
    <aside
      ref={ref}
      className={
        "max-w-full overflow-hidden p-2.5 text-center " +
        (device === "mobile"
          ? "hidden compact:block"
          : device === "desktop"
            ? "compact:hidden"
            : "")
      }
    >
      <small className="block text-[#777]">বিজ্ঞাপন</small>
      <a href={"/api/ads/" + id} target="_blank" rel="sponsored noreferrer">
        <NewsImage className="mx-auto max-h-[250px]" src={image} alt={title} />
      </a>
    </aside>
  );
}
