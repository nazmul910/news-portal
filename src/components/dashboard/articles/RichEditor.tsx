"use client";
import { articleProseClasses } from "@/components/article/prose-classes";
import { useState } from "react";
import { AdMarker, InlineVideo } from "./EmbeddedMedia";
import InsertDialog, { type InsertMode } from "./InsertDialog";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Youtube from "@tiptap/extension-youtube";
import { TableKit } from "@tiptap/extension-table";
import TextAlign from "@tiptap/extension-text-align";
import {
  Bold,
  AlignCenter,
  AlignLeft,
  Strikethrough,
  Minus,
  Maximize,
  Images,
  Megaphone,
  RemoveFormatting,
  Italic,
  Heading2,
  List,
  ListOrdered,
  Quote,
  Undo,
  Redo,
  ImagePlus,
  Video,
  Link2,
  Table as TableIcon,
  Underline,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { bn } from "@/lib/format";

export default function RichEditor({
  initial,
  onChange,
  onDocument,
}: {
  onDocument: (doc: string) => void;
  initial: string;
  onChange: (v: string, doc: string) => void;
}) {
  const [mode, insert] = useState<InsertMode | null>(null),
    [full, fullscreen] = useState(false);
  const editor = useEditor({
    extensions: [
      StarterKit,
      InlineVideo,
      AdMarker,
      Image,
      Youtube.configure({ nocookie: true }),
      TableKit,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
    ],
    immediatelyRender: false,
    content: initial,

    onCreate: ({ editor }) => onDocument(JSON.stringify(editor.getJSON())),
    onUpdate: ({ editor }) =>
      onChange(editor.getHTML(), JSON.stringify(editor.getJSON())),
    editorProps: {
      attributes: {
        class:
          articleProseClasses +
          " min-h-[340px] p-[18px] font-news-sans text-[18px] leading-[1.75] wrap-anywhere outline-none [&_[data-demu-ad]]:border [&_[data-demu-ad]]:border-dashed [&_[data-demu-ad]]:border-[#aaa] [&_[data-demu-ad]]:bg-[#fafafa] [&_[data-demu-ad]]:text-center [&_[data-demu-ad]]:text-[#777]",
        "aria-label": "সংবাদের মূল লেখা",
      },
    },
  });
  if (!editor) return <p>সম্পাদক খুলছে…</p>;
  const buttons: [string, typeof Bold, () => unknown][] = [
    ["Bold", Bold, () => editor.chain().focus().toggleBold().run()],
    ["Italic", Italic, () => editor.chain().focus().toggleItalic().run()],
    [
      "Underline",
      Underline,
      () => editor.chain().focus().toggleUnderline().run(),
    ],
    [
      "Heading",
      Heading2,
      () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
    ],
    [
      "Bullet List",
      List,
      () => editor.chain().focus().toggleBulletList().run(),
    ],
    [
      "Numbered List",
      ListOrdered,
      () => editor.chain().focus().toggleOrderedList().run(),
    ],
    [
      "Blockquote",
      Quote,
      () => editor.chain().focus().toggleBlockquote().run(),
    ],
    ["Insert Link", Link2, () => insert("link")],
    ["Insert Image", ImagePlus, () => insert("image")],
    ["Insert Video", Video, () => insert("video")],
    ["Insert Gallery", Images, () => insert("gallery")],
    [
      "Strikethrough",
      Strikethrough,
      () => editor.chain().focus().toggleStrike().run(),
    ],
    [
      "Align Left",
      AlignLeft,
      () => editor.chain().focus().setTextAlign("left").run(),
    ],
    [
      "Align Center",
      AlignCenter,
      () => editor.chain().focus().setTextAlign("center").run(),
    ],
    [
      "Horizontal Rule",
      Minus,
      () => editor.chain().focus().setHorizontalRule().run(),
    ],
    [
      "Insert Ad Slot",
      Megaphone,
      () => editor.chain().focus().insertContent({ type: "adMarker" }).run(),
    ],
    [
      "Clear Formatting",
      RemoveFormatting,
      () => editor.chain().focus().unsetAllMarks().clearNodes().run(),
    ],
    ["Toggle Full Screen", Maximize, () => fullscreen(!full)],
    [
      "Insert Table",
      TableIcon,
      () =>
        editor
          .chain()
          .focus()
          .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
          .run(),
    ],
    ["Undo", Undo, () => editor.chain().focus().undo().run()],
    ["Redo", Redo, () => editor.chain().focus().redo().run()],
  ];
  return (
    <div
      className={
        "overflow-hidden rounded-[6px] border border-[#ddd] " +
        (full
          ? "full-editor fixed inset-2.5 z-[48] overflow-auto bg-white"
          : "")
      }
    >
      <div className="in-[.full-editor]:sticky in-[.full-editor]:top-0 in-[.full-editor]:z-1 flex flex-wrap gap-px border-b border-[#ddd] bg-[#f6f6f6]">
        {buttons.map(([label, Icon, fn]) => (
          <Tooltip key={label}>
            <TooltipTrigger asChild>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                aria-label={label}
                onClick={fn}
              >
                <Icon />
              </Button>
            </TooltipTrigger>
            <TooltipContent>{label}</TooltipContent>
          </Tooltip>
        ))}
      </div>
      <EditorContent editor={editor} />
      {mode && (
        <InsertDialog mode={mode} editor={editor} close={() => insert(null)} />
      )}
      <small className="block border-t border-[#eee] px-3 py-[5px]">
        {bn(editor.getText().trim().split(/\s+/).filter(Boolean).length)} শব্দ ·{" "}
        {bn(editor.getText().length)} অক্ষর
      </small>
    </div>
  );
}
