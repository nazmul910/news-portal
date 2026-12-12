import type { Block } from "@prisma/client";
import type { Story } from "@/lib/news";
import AdSlot from "@/components/layouts/AdSlot";
import Subscribe from "@/components/layouts/Subscribe";
import SectionPresentation from "./SectionPresentation";
export default function CategorySection({
  block,
  stories,
}: {
  block: Block;
  stories: Story[];
}) {
  return (
    <SectionPresentation
      block={block}
      stories={stories}
      extra={
        block.layout === "advertisement" ? (
          <AdSlot placement="home" />
        ) : block.layout === "newsletter" ? (
          <Subscribe />
        ) : undefined
      }
    />
  );
}
