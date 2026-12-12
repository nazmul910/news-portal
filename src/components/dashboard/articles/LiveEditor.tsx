"use client";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { saveLive } from "@/server/extra-actions";
export default function LiveEditor({
  id,
  initial,
}: {
  id: string;
  initial: { id: string; title: string; body: string }[];
}) {
  const [items, set] = useState(initial),
    [edit, select] = useState(""),
    [title, name] = useState(""),
    [body, write] = useState("");
  return (
    <details className="mt-[14px] border-t border-news-line">
      <summary className="py-2.5 font-semibold">Live Updates</summary>
      {items.map((x) => (
        <button
          type="button"
          className="flex items-center justify-between gap-2.5 border-t border-[#eee] py-[9px] tabular-nums"
          key={x.id}
          onClick={() => {
            select(x.id);
            name(x.title);
            write(x.body);
          }}
        >
          {x.title}
        </button>
      ))}
      <Input
        aria-label="আপডেটের শিরোনাম"
        placeholder="আপডেটের শিরোনাম"
        value={title}
        onChange={(e) => name(e.target.value)}
      />
      <Textarea
        aria-label="আপডেটের বিবরণ"
        value={body}
        onChange={(e) => write(e.target.value)}
      />
      <Button
        variant="secondary"
        type="button"
        onClick={async () => {
          const r = await saveLive(id, edit, title, body);
          if (r.item) {
            set([r.item, ...items.filter((x) => x.id !== r.item.id)]);
            select("");
            name("");
            write("");
            toast.success("লাইভ আপডেট সংরক্ষিত");
          } else toast.error(r.error);
        }}
      >
        Save Update
      </Button>
    </details>
  );
}
