import { Node } from "@tiptap/core";
export const InlineVideo = Node.create({
  name: "inlineVideo",
  group: "block",
  atom: true,
  addAttributes() {
    return { src: { default: "" } };
  },
  parseHTML() {
    return [{ tag: "video[src]" }];
  },
  renderHTML({ HTMLAttributes }) {
    return [
      "video",
      {
        src: HTMLAttributes.src,
        controls: "",
        preload: "metadata",
        class: "video aspect-video w-full object-cover",
      },
    ];
  },
});
export const AdMarker = Node.create({
  name: "adMarker",
  group: "block",
  atom: true,
  parseHTML() {
    return [{ tag: "div[data-demu-ad]" }];
  },
  renderHTML() {
    return ["div", { "data-demu-ad": "true" }, "বিজ্ঞাপন"];
  },
});
