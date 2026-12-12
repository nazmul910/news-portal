"use client";
import { useState } from "react";
import { toast } from "sonner";
import { englishStatuses } from "@/lib/dashboard-labels";
import { types } from "@/lib/format";
import { ancestors, type Branch } from "@/lib/tree";
import { quickTag } from "@/server/extra-actions";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { Article } from "./editor-types";
export default function PublishingPanel({
  article: a,
  cats,
  tags: initialTags,
  publish,
  status,
  setStatus,
  manageTags,
  changed,
}: {
  article: Article | null;
  cats: Branch[];
  tags: { id: string; name: string }[];
  publish: boolean;
  status: string;
  setStatus: (s: string) => void;
  manageTags: boolean;
  changed: () => void;
}) {
  const [tagQuery, filter] = useState("");
  const [tags, setTags] = useState(initialTags),
    [newTags, newSelected] = useState<string[]>([]);
  return (
    <section className="rounded-[10px] border border-[#e1e2e6] bg-white shadow-[0_2px_4px_#15162204] mb-4 min-w-0 p-[18px] compact:p-[14px]">
      <h3 className="mb-[13px] text-[17px] font-semibold">প্রকাশনা</h3>
      <label className="my-[13px] grid gap-[5px] font-[550]">
        অবস্থা
        <select
          className="font-normal max-w-full rounded-[6px] border border-input bg-white px-2.5 py-1.5 text-[#272727]"
          name="status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          {Object.entries(englishStatuses)
            .filter(
              ([v]) => publish || ["DRAFT", "IN_REVIEW", a?.status].includes(v),
            )
            .map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
        </select>
      </label>
      {status === "SCHEDULED" && (
        <label className="my-[13px] grid gap-[5px] font-[550]">
          প্রকাশের সময় (ঢাকা)
          <Input
            className="font-normal"
            name="schedule"
            type="datetime-local"
            defaultValue={a?.schedule}
            required
          />
        </label>
      )}
      <label className="my-[13px] grid gap-[5px] font-[550]">
        প্রধান বিভাগ
        <select
          className="font-normal max-w-full rounded-[6px] border border-input bg-white px-2.5 py-1.5 text-[#272727]"
          required
          name="categoryId"
          defaultValue={a?.categoryId || ""}
        >
          <option value="">বিভাগ বাছুন</option>
          {cats.map((c) => (
            <option key={c.id} value={c.id}>
              {ancestors(cats, c.id)
                .map((x) => x.name)
                .join(" › ")}
            </option>
          ))}
        </select>
      </label>
      <label className="my-[13px] grid gap-[5px] font-[550]">
        ধরন
        <select
          className="font-normal max-w-full rounded-[6px] border border-input bg-white px-2.5 py-1.5 text-[#272727]"
          name="type"
          defaultValue={a?.type}
        >
          {types.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <details className="mt-[14px] border-t border-news-line">
        <summary className="py-2.5 font-semibold">
          Additional Categories
        </summary>
        <div className="grid max-h-[185px] grid-cols-[1fr_1fr] gap-x-2.5 gap-y-1 overflow-auto py-[7px] text-[13px]">
          {cats.map((c) => (
            <label key={c.id}>
              <input
                className="accent-news-red"
                type="checkbox"
                name="categories"
                value={c.id}
                defaultChecked={a?.categories.includes(c.id)}
              />{" "}
              {c.name}
            </label>
          ))}
        </div>
      </details>
      <details className="mt-[14px] border-t border-news-line" open>
        <summary className="py-2.5 font-semibold">Tags</summary>
        <Input
          placeholder="ট্যাগ খুঁজুন"
          value={tagQuery}
          onChange={(e) => filter(e.target.value)}
        />
        <div className="grid max-h-[185px] grid-cols-[1fr_1fr] gap-x-2.5 gap-y-1 overflow-auto py-[7px] text-[13px]">
          {tags.map((t) => (
            <label key={t.id} hidden={!t.name.includes(tagQuery)}>
              <input
                className="accent-news-red"
                type="checkbox"
                name="tags"
                value={t.id}
                defaultChecked={
                  a?.tags.includes(t.id) || newTags.includes(t.id)
                }
              />{" "}
              {t.name}
            </label>
          ))}
        </div>
        {manageTags && (
          <Button
            type="button"
            variant="outline"
            onClick={async () => {
              const name = tagQuery.trim();
              if (!name) return toast.error("নতুন ট্যাগের নাম লিখুন");
              const r = await quickTag(name);
              if (r.item) {
                setTags([...tags, r.item]);
                newSelected([...newTags, r.item.id]);
                filter("");
                changed();
                toast.success("ট্যাগ তৈরি হয়েছে");
              } else toast.error(r.error);
            }}
          >
            Create Tag
          </Button>
        )}
      </details>
      {publish && (
        <div className="grid max-h-[185px] grid-cols-[1fr_1fr] gap-x-2.5 gap-y-1 overflow-auto py-[7px] text-[13px]">
          <label>
            <input
              className="accent-news-red"
              name="featured"
              type="checkbox"
              defaultChecked={a?.featured}
            />{" "}
            প্রধান সংবাদ
          </label>
          <label>
            <input
              className="accent-news-red"
              name="breaking"
              type="checkbox"
              defaultChecked={a?.breaking}
            />{" "}
            শিরোনাম
          </label>
        </div>
      )}
      <details className="mt-[14px] border-t border-news-line">
        <summary className="py-2.5 font-semibold">
          Visibility and Breaking News Schedule
        </summary>
        {(
          [
            ["selected", "সম্পাদকের বাছাই", false],
            ["comments", "মন্তব্য", true],
            ["ads", "বিজ্ঞাপন", true],
            ["homepage", "প্রচ্ছদে দেখান", true],
            ["noindex", "সার্চ ইনডেক্স বন্ধ", false],
          ] as const
        ).map(([k, l, v]) => (
          <label className="my-2.5 flex items-center gap-2" key={k}>
            <input
              className="accent-news-red"
              name={k}
              type="checkbox"
              defaultChecked={a?.[k] ?? v}
            />
            {l}
          </label>
        ))}
        {(["breakingStart", "breakingEnd"] as const).map((k, i) => (
          <label key={k} className="my-[13px] grid gap-[5px] font-[550]">
            {i ? "শিরোনামের শেষ" : "শিরোনামের শুরু"}
            <Input
              className="font-normal"
              type="datetime-local"
              name={k}
              defaultValue={a?.[k]}
            />
          </label>
        ))}
      </details>
    </section>
  );
}
