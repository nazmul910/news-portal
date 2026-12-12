"use client";
import { useState } from "react";
import type { Editor } from "@tiptap/core";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { safeLink, videoEmbed, newsroomVideo } from "@/lib/format";
export type InsertMode = "link" | "image" | "video" | "gallery";
const names = {
  link: "লিংক",
  image: "ছবি",
  video: "ভিডিও",
  gallery: "গ্যালারি",
};
export default function InsertDialog({
  mode,
  editor,
  close,
}: {
  mode: InsertMode;
  editor: Editor;
  close: () => void;
}) {
  const [value, set] = useState("");
  function insert() {
    const urls = value
      .split(/\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (!urls.length || urls.some((u) => !safeLink(u)))
      return toast.error("সঠিক HTTPS অথবা স্থানীয় লিংক দিন।");
    const url = urls[0];
    if (mode === "video") {
      if (videoEmbed(url)) editor.commands.setYoutubeVideo({ src: url });
      else if (newsroomVideo(url))
        editor
          .chain()
          .focus()
          .insertContent({ type: "inlineVideo", attrs: { src: url } })
          .run();
      else return toast.error("ইউটিউব অথবা মিডিয়া লাইব্রেরির ভিডিও লিংক দিন।");
    } else if (mode === "link") {
      const chain = editor.chain().focus();
      if (editor.state.selection.empty)
        chain
          .insertContent({
            type: "text",
            text: url,
            marks: [{ type: "link", attrs: { href: url } }],
          })
          .run();
      else chain.setLink({ href: url }).run();
    } else
      for (const src of mode === "gallery" ? urls : [url])
        editor.chain().focus().setImage({ src }).run();
    close();
  }
  return (
    <Dialog
      open
      onOpenChange={(v) => {
        if (!v) close();
      }}
    >
      <DialogContent>
        <DialogTitle>{names[mode]} যুক্ত করুন</DialogTitle>
        <DialogDescription>
          {mode === "gallery"
            ? "প্রতি লাইনে একটি ছবির লিংক দিন।"
            : mode === "video"
              ? "ইউটিউব লিংক অথবা লাইব্রেরির ভিডিও URL দিন।"
              : "লিংক লিখুন।"}
        </DialogDescription>
        <Textarea
          autoFocus
          aria-label="লিংক"
          value={value}
          onChange={(e) => set(e.target.value)}
        />
        <Button type="button" onClick={insert}>
          Insert
        </Button>
      </DialogContent>
    </Dialog>
  );
}
