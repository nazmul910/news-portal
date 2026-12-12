"use client";
import { useState } from "react";
import { ArrowUp, ArrowDown, GripVertical } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { saveOrder } from "@/server/order";
type Item = { id: string; title: string; active: boolean };
export default function OrderEditor({
  items,
  kind,
}: {
  items: Item[];
  kind: "menus" | "sections";
}) {
  const [rows, set] = useState(items),
    [drag, grab] = useState(""),
    [saving, busy] = useState(false),
    router = useRouter();
  function move(from: number, to: number) {
    if (from < 0 || to < 0 || to >= rows.length) return;
    const next = [...rows];
    next.splice(to, 0, next.splice(from, 1)[0]);
    set(next);
  }
  return (
    <details className="mt-[14px] rounded-[10px] border border-[#e1e2e6] bg-white shadow-[0_2px_4px_#15162204] mb-4 min-w-0 p-[18px] compact:p-[14px]">
      <summary className="py-2.5 font-semibold">
        Preview Order and Visibility
      </summary>
      <ol>
        {rows.map((row, i) => (
          <li
            key={row.id}
            className="flex items-center gap-[9px] border-b border-[#e7e7e7] p-[5px]"
            draggable
            onDragStart={() => grab(row.id)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() =>
              move(
                rows.findIndex((x) => x.id === drag),
                i,
              )
            }
          >
            <GripVertical size={15} />
            <label className="flex-1">
              <input
                className="accent-news-red"
                type="checkbox"
                checked={row.active}
                onChange={(e) =>
                  set(
                    rows.map((r) =>
                      r.id === row.id ? { ...r, active: e.target.checked } : r,
                    ),
                  )
                }
              />{" "}
              {row.title}
            </label>
            <Button
              size="icon"
              type="button"
              variant="ghost"
              disabled={!i}
              aria-label="Move Up"
              onClick={() => move(i, i - 1)}
            >
              <ArrowUp />
            </Button>
            <Button
              size="icon"
              type="button"
              variant="ghost"
              disabled={i === rows.length - 1}
              aria-label="Move Down"
              onClick={() => move(i, i + 1)}
            >
              <ArrowDown />
            </Button>
          </li>
        ))}
      </ol>
      <p className="my-2.5 text-[14px] text-news-muted">
        {rows
          .filter((x) => x.active)
          .map((x) => x.title)
          .join("　›　")}
      </p>
      <Button
        disabled={saving}
        onClick={async () => {
          busy(true);
          try {
            const r = await saveOrder(
              kind,
              rows.map(({ id, active }) => ({ id, active })),
            );
            if (r.error) toast.error(r.error);
            else {
              toast.success("বিন্যাস সংরক্ষণ হয়েছে");
              router.refresh();
            }
          } finally {
            busy(false);
          }
        }}
      >
        Publish Layout
      </Button>
    </details>
  );
}
