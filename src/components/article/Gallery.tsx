"use client";
import NewsImage from "@/components/common/NewsImage";
import { useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { bn } from "@/lib/format";
export default function Gallery({
  images,
  title,
}: {
  images: string[];
  title: string;
}) {
  const [index, set] = useState<number | null>(null);
  if (!images.length) return null;
  return (
    <>
      <div className="gallery grid max-h-[340px] grid-cols-[repeat(3,1fr)] gap-2 overflow-auto">
        {images.map((src, i) => (
          <button
            key={i}
            aria-label={"ছবি " + bn(i + 1) + " বড় করে দেখুন"}
            onClick={() => set(i)}
          >
            <NewsImage
              className="aspect-[4/3] w-full object-cover"
              src={src}
              alt={title + " · " + bn(i + 1)}
              loading="lazy"
            />
          </button>
        ))}
      </div>
      <Dialog
        open={index !== null}
        onOpenChange={(v) => {
          if (!v) set(null);
        }}
      >
        <DialogContent className="sm:max-w-4xl">
          <DialogTitle>
            {title} · {bn((index || 0) + 1)} / {bn(images.length)}
          </DialogTitle>
          {index !== null && <NewsImage src={images[index]} alt={title} />}
          <div className="flex gap-2">
            <Button
              variant="outline"
              disabled={!index}
              onClick={() => set((index || 0) - 1)}
            >
              আগের ছবি
            </Button>
            <Button
              variant="outline"
              disabled={index === images.length - 1}
              onClick={() => set((index || 0) + 1)}
            >
              পরের ছবি
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
