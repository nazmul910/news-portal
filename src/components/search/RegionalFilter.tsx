"use client";
import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
type Place = {
  id: string;
  parentId: string | null;
  slug: string;
  title: string;
};
export default function RegionalFilter({ places }: { places: Place[] }) {
  const [path, set] = useState<string[]>([]);
  const last = places.find((x) => x.id === path.at(-1));
  return (
    <div className="my-5 flex flex-wrap items-center gap-[9px] border border-news-line bg-news-soft p-4">
      {[null, ...path].map((parent, i) => {
        const options = places.filter((x) => x.parentId === parent);
        return options.length ? (
          <select
            className="max-w-full rounded-[6px] border border-input bg-white px-2.5 py-1.5 text-[#272727]"
            key={parent || "root"}
            aria-label={["বিভাগ", "জেলা", "উপজেলা"][i] || "এলাকা"}
            value={path[i] || ""}
            onChange={(e) =>
              set([
                ...path.slice(0, i),
                ...(e.target.value ? [e.target.value] : []),
              ])
            }
          >
            <option value="">
              {["বিভাগ", "জেলা", "উপজেলা"][i] || "এলাকা"} বাছুন
            </option>
            {options.map((x) => (
              <option value={x.id} key={x.id}>
                {x.title}
              </option>
            ))}
          </select>
        ) : null;
      })}
      {last && (
        <Button asChild>
          <Link href={"/region/" + last.slug}>সংবাদ দেখুন</Link>
        </Button>
      )}
    </div>
  );
}
