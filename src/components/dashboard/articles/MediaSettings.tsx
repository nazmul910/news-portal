"use client";
import { toast } from "sonner";
import { uploadMedia } from "../media/upload-media";
import { newsroomVideo } from "@/lib/format";
import { useState } from "react";
import { ImageIcon, X } from "lucide-react";
import MediaPicker from "./MediaPicker";
import NewsImage from "@/components/common/NewsImage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { Article, ArticleMedia } from "./editor-types";
export default function MediaSettings({
  article: a,
  media,
  places,
  upload,
  changed,
  authors,
}: {
  authors: { id: string; name: string }[];
  article: Article | null;
  media: ArticleMedia[];
  places: { title: string }[];
  upload: boolean;
  changed: () => void;
}) {
  const [image, setImage] = useState(a?.image || ""),
    [video, setVideo] = useState(a?.video || "");
  const [uploading, setUploading] = useState(false);
  return (
    <section
      className="rounded-[10px] border border-[#e1e2e6] bg-white shadow-[0_2px_4px_#15162204] mb-4 min-w-0 p-[18px] compact:p-[14px]"
      aria-busy={uploading}
    >
      <h3 className="mb-[13px] text-[17px] font-semibold">মিডিয়া ও এসইও</h3>
      <fieldset className="my-[13px] min-w-0">
        <legend className="mb-1.5 font-[550]">প্রধান ছবি</legend>
        <input name="image" type="hidden" value={image} />
        <div className="overflow-hidden rounded-lg border border-border">
          {image ? (
            <NewsImage
              src={image}
              alt="প্রধান ছবির প্রিভিউ"
              className="aspect-video w-full bg-zinc-50 object-contain"
              sizes="(max-width: 760px) 100vw, 420px"
            />
          ) : (
            <div className="flex items-center justify-center gap-2 bg-zinc-50 px-3 py-5 text-sm text-muted-foreground">
              <ImageIcon aria-hidden className="size-5" />
              কোনো ছবি বাছাই করা হয়নি
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border p-2">
            <MediaPicker
              media={media}
              upload={upload}
              onPick={(url, type) => {
                if (type === "video") setVideo(url);
                else setImage(url);
                changed();
              }}
            />
            {image && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="hover:bg-rose-50 hover:text-destructive"
                onClick={() => {
                  setImage("");
                  changed();
                }}
              >
                <X /> Remove image
              </Button>
            )}
          </div>
        </div>
      </fieldset>
      <label className="my-[13px] grid gap-[5px] font-[550]">
        ভিডিও / ইউটিউব
        <Input
          className="font-normal"
          name="video"
          value={video}
          onChange={(e) => setVideo(e.target.value)}
        />
      </label>
      {newsroomVideo(video) && (
        <video
          className="aspect-video w-full object-cover"
          controls
          playsInline
          preload="metadata"
          src={video}
          aria-label="ভিডিও প্রিভিউ"
        />
      )}
      {upload && (
        <label className="my-[13px] grid gap-[5px] font-[550]">
          {uploading
            ? "Uploading video…"
            : "Upload Video (MP4 / WebM, up to 25 MB)"}
          <Input
            className="font-normal"
            type="file"
            accept="video/mp4,video/webm"
            disabled={uploading}
            onChange={async (event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              event.target.value = "";
              if (file.size > 25 * 1024 * 1024) {
                toast.error("ভিডিও ২৫ এমবির বেশি।");
                return;
              }
              setUploading(true);
              try {
                setVideo(await uploadMedia(file));
                changed();
                toast.success("ভিডিও যুক্ত হয়েছে।");
              } catch (error) {
                toast.error(
                  error instanceof Error ? error.message : "আপলোড করা যায়নি।",
                );
              } finally {
                setUploading(false);
              }
            }}
          />
        </label>
      )}
      <details className="mt-[14px] border-t border-news-line">
        <summary className="py-2.5 font-semibold">Coauthors</summary>
        <div className="grid max-h-[185px] grid-cols-[1fr_1fr] gap-x-2.5 gap-y-1 overflow-auto py-[7px] text-[13px]">
          {authors.map((x) => (
            <label key={x.id}>
              <input
                className="accent-news-red"
                type="checkbox"
                name="coauthors"
                value={x.id}
                defaultChecked={a?.coauthors.includes(x.id)}
              />{" "}
              {x.name}
            </label>
          ))}
        </div>
      </details>
      <label className="my-[13px] grid gap-[5px] font-[550]">
        গ্যালারির ছবি (প্রতি লাইনে একটি URL)
        <Textarea
          className="font-normal"
          name="gallery"
          defaultValue={a?.gallery.join("\n")}
        />
      </label>
      {(
        [
          ["source", "সংবাদের উৎস"],
          ["referenceUrl", "সূত্রের লিংক"],
          ["canonical", "ক্যানোনিক্যাল URL"],
          ["imageAlt", "ছবির বিকল্প লেখা"],
          ["credit", "ছবির স্বত্ব"],
          ["caption", "ক্যাপশন"],
          ["region", "স্থান"],
          ["slug", "স্লাগ"],
          ["seoTitle", "এসইও শিরোনাম"],
          ["seoDescription", "মেটা বিবরণ"],
        ] as const
      ).map(([k, l]) => (
        <label key={k} className="my-[13px] grid gap-[5px] font-[550]">
          {l}
          <Input
            className="font-normal"
            name={k}
            defaultValue={a?.[k]}
            list={k === "region" ? "demu-places" : undefined}
          />
        </label>
      ))}
      <datalist id="demu-places">
        {places.map((p, i) => (
          <option key={i} value={p.title} />
        ))}
      </datalist>
    </section>
  );
}
