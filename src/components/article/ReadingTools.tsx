"use client";
import { useEffect, useState } from "react";
import { Minus, Plus, Copy, Share2, Bookmark } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { toggleBookmark, recordRead } from "@/server/reader-actions";
export default function ReadingTools({
  id,
  title,
  logged,
  saved,
}: {
  id: string;
  title: string;
  logged: boolean;
  saved: boolean;
}) {
  const [marked, mark] = useState(saved),
    [share, setShare] = useState(false);
  useEffect(() => {
    const size = Number(localStorage.getItem("demu-text"));
    if (size >= 16 && size <= 32)
      document.documentElement.style.setProperty("--reading-size", size + "px");
    const key = "demu-read-" + id;
    if (!sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, "1");
      void recordRead(id).catch(() => sessionStorage.removeItem(key));
    }
  }, [id]);
  function zoom(delta: number) {
    const el = document.querySelector(".reading-body");
    if (!el) return;
    if (!delta) {
      document.documentElement.style.removeProperty("--reading-size");
      localStorage.removeItem("demu-text");
      return;
    }
    const size = Math.max(
      16,
      Math.min(32, parseFloat(getComputedStyle(el).fontSize) + delta),
    );
    document.documentElement.style.setProperty("--reading-size", size + "px");
    localStorage.setItem("demu-text", String(size));
  }
  const url =
    typeof window === "undefined" ? "" : encodeURIComponent(location.href);
  return (
    <div className="my-[15px] flex flex-wrap items-center gap-1.5">
      <Button
        variant="outline"
        size="icon"
        aria-label="লেখা ছোট করুন"
        onClick={() => zoom(-2)}
      >
        <Minus />
      </Button>
      <Button
        variant="outline"
        size="icon"
        aria-label="স্বাভাবিক অক্ষর"
        onClick={() => zoom(0)}
      >
        অ
      </Button>
      <Button
        variant="outline"
        size="icon"
        aria-label="লেখা বড় করুন"
        onClick={() => zoom(2)}
      >
        <Plus />
      </Button>
      <Button
        size="icon"
        variant="outline"
        aria-label="লিংক কপি"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(location.href);
            toast.success("লিংক কপি হয়েছে");
          } catch {
            toast.error("কপি করা যায়নি");
          }
        }}
      >
        <Copy />
      </Button>
      <Button
        size="icon"
        variant="outline"
        aria-label="শেয়ার"
        onClick={() => {
          if (navigator.share)
            void navigator.share({ title, url: location.href }).catch(() => {});
          else setShare(!share);
        }}
      >
        <Share2 />
      </Button>
      {logged && (
        <Button
          variant="outline"
          size="icon"
          aria-label="বুকমার্ক"
          aria-pressed={marked}
          onClick={async () => {
            const r = await toggleBookmark(id);
            if (r.error) toast.error(r.error);
            else mark(!!r.saved);
          }}
        >
          <Bookmark fill={marked ? "currentColor" : "none"} />
        </Button>
      )}
      {share && (
        <div className="my-3 flex flex-wrap items-center gap-2">
          {Object.entries({
            Facebook: "https://www.facebook.com/sharer/sharer.php?u=",
            WhatsApp: "https://wa.me/?text=",
            X: "https://twitter.com/intent/tweet?url=",
            Telegram: "https://t.me/share/url?url=",
            LinkedIn: "https://www.linkedin.com/sharing/share-offsite/?url=",
          }).map(([k, v]) => (
            <a
              className="rounded-[20px] border border-[#e1dedd] bg-[#faf9f8] px-2.5 py-[3px] text-[13px] aria-[current=page]:bg-[#fbecef] aria-[current=page]:text-[#a4122a]"
              key={k}
              href={v + url}
              target="_blank"
              rel="noreferrer"
            >
              {k}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
