"use client";
import { useState } from "react";
import { Menu, Search } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetDescription,
} from "@/components/ui/sheet";
import SearchBox from "@/components/search/SearchBox";
import MenuLinks from "./MenuLinks";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import CategoryTree from "@/components/common/CategoryTree";
import { type Branch } from "@/lib/tree";
export default function NavigationTools({
  rows,
  links,
}: {
  rows: Branch[];
  links: {
    id: string;
    parentId: string | null;
    newTab: boolean;
    title: string;
    link: string;
  }[];
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="nav-tools [&_button_svg]:size-5 flex items-center justify-self-end gap-[9px] compact:contents">
      <SearchBox />
      <span className="h-[18px] border-l border-[#ddd] compact:hidden" />
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="compact:absolute compact:right-3"
            aria-label="সব বিভাগ"
          >
            <Menu />
          </Button>
        </SheetTrigger>
        <SheetContent className="news-drawer [&_.cat-tree]:mx-5 bg-[#1a1a1c] text-white overflow-y-auto">
          <SheetHeader>
            <SheetTitle className="text-white">বিভাগসমূহ</SheetTitle>
            <SheetDescription>ডেমো নিউজ</SheetDescription>
          </SheetHeader>
          <form action="/search" className="flex gap-2 px-5">
            <Input
              className="bg-white text-black"
              name="q"
              placeholder="সংবাদ খুঁজুন"
            />
            <Button aria-label="খুঁজুন">
              <Search />
            </Button>
          </form>
          <CategoryTree rows={rows} onNavigate={() => setOpen(false)} />
          <MenuLinks items={links} />
        </SheetContent>
      </Sheet>
    </div>
  );
}
