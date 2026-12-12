"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import PublicationTime from "@/components/common/PublicationTime";
import { bn } from "@/lib/format";
type Item = {
  id: string;
  title: string;
  slug: string;
  publishedAt: Date | null;
  category: { name: string };
};
export default function NewsRail({
  latest,
  popular,
}: {
  latest: Item[];
  popular: Item[];
}) {
  const [mode, set] = useState(0);
  return (
    <aside className="rail phone:mt-1 self-start border-t-[3px] border-news-ink bg-[#f8f7f5] px-[15px] tablet:col-span-full">
      <div className="flex border-b border-[#d7d5d3]">
        {["সর্বশেষ", "সর্বাধিক পঠিত"].map((s, i) => (
          <button
            className="w-1/2 px-1 py-[11px] text-[16px] font-semibold aria-pressed:text-news-red aria-pressed:shadow-[0_2px_#c8102e]"
            key={s}
            aria-pressed={i === mode}
            onClick={() => set(i)}
          >
            {s}
          </button>
        ))}
      </div>
      <ol className="list-none p-0 tablet:grid tablet:gap-y-0 tablet:grid-cols-[repeat(3,1fr)] tablet:gap-x-4 compact:grid-cols-[1fr_1fr] phone:block">
        {(mode ? popular : latest).slice(0, 5).map((s, i) => (
          <li
            className="flex gap-[13px] border-b border-news-line py-3 tablet:nth-[n+4]:hidden compact:nth-3:hidden phone:nth-3:flex phone:py-[9px]"
            key={s.id}
          >
            <b className="font-news-serif text-[31px] leading-[1.5] font-bold text-[#b7aaa6]">
              {bn(i + 1).padStart(2, "০")}
            </b>
            <div>
              <small className="block text-[12px] text-news-red">
                {s.category.name}
              </small>
              <Link
                className="block font-news-serif text-[16px] leading-[1.5] font-bold"
                href={"/news/" + s.slug}
              >
                {s.title}
              </Link>
              {s.publishedAt && (
                <PublicationTime
                  className="text-[12px] text-news-muted"
                  value={s.publishedAt}
                />
              )}
            </div>
          </li>
        ))}
      </ol>
      <Link
        className="flex items-center justify-between py-[11px] text-[14px]"
        href={mode ? "/most-read" : "/latest"}
      >
        সকল সংবাদ <ArrowUpRight size={15} />
      </Link>
    </aside>
  );
}
