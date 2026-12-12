"use client";
import NewsImage from "@/components/common/NewsImage";
import { safeLink } from "@/lib/format";
import { uploadMedia } from "../media/upload-media";
import { useState } from "react";
import { Images } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
type Asset = { id: string; type: string; url: string; title: string };
export default function MediaPicker({
  media,
  onPick,
  upload,
}: {
  media: Asset[];
  onPick: (s: string, type: string) => void;
  upload: boolean;
}) {
  const [open, set] = useState(false),
    [q, find] = useState(""),
    [imageLink, setImageLink] = useState(""),
    [busy, work] = useState(false);
  return (
    <Dialog open={open} onOpenChange={set}>
      <DialogTrigger asChild>
        <Button type="button" variant="outline">
          <Images /> Choose Media
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>মিডিয়া লাইব্রেরি</DialogTitle>
        <DialogDescription>সংবাদের ছবি বা ভিডিও নির্বাচন করুন।</DialogDescription>
        <Input
          value={q}
          onChange={(e) => find(e.target.value)}
          placeholder="মিডিয়া খুঁজুন"
        />
        <div className="grid max-h-[340px] grid-cols-[repeat(3,1fr)] gap-2 overflow-auto">
          {media
            .filter((m) => m.title.includes(q))
            .map((m) => (
              <button
                className="text-left text-[13px] wrap-anywhere"
                key={m.id}
                type="button"
                onClick={() => {
                  onPick(m.url, m.type);
                  set(false);
                }}
              >
                {m.type === "image" ? (
                  <NewsImage
                    className="aspect-[4/3] w-full object-cover"
                    src={m.url}
                    alt={m.title}
                  />
                ) : (
                  <video
                    className="aspect-[4/3] w-full object-cover"
                    src={m.url}
                    preload="metadata"
                  />
                )}
                {m.title}
              </button>
            ))}
        </div>
        {upload && (
          <label className="my-[13px] grid gap-[5px] font-[550]">
            Upload Media
            <Input
              className="font-normal"
              disabled={busy}
              type="file"
              accept="image/png,image/jpeg,image/webp,video/mp4,video/webm"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                work(true);
                try {
                  onPick(await uploadMedia(file), file.type.split("/")[0]);
                  set(false);
                  toast.success("আপলোড হয়েছে");
                } catch (error) {
                  toast.error(
                    error instanceof Error ? error.message : "আপলোড ব্যর্থ",
                  );
                } finally {
                  work(false);
                }
              }}
            />
          </label>
        )}
        <details>
          <summary className="cursor-pointer text-sm font-medium">Add an image by link</summary>
          <div className="mt-2 flex gap-2">
            <Input
              aria-label="Image link"
              placeholder="https://…"
              value={imageLink}
              onChange={(e) => setImageLink(e.target.value)}
            />
            <Button
              type="button"
              variant="outline"
              disabled={!safeLink(imageLink.trim())}
              onClick={() => {
                onPick(imageLink.trim(), "image");
                setImageLink("");
                set(false);
              }}
            >
              Use image
            </Button>
          </div>
        </details>
      </DialogContent>
    </Dialog>
  );
}
