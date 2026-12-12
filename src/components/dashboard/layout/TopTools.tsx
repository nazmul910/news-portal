import Link from "next/link";
import { Bell, Search } from "lucide-react";
import { Popover as Pop } from "radix-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
export default function TopTools({
  review,
  canSearch,
}: {
  review: { id: string; title: string }[];
  canSearch: boolean;
}) {
  return (
    <div className="ml-auto flex items-center gap-[7px] compact:gap-0">
      {canSearch && (
        <form className="relative compact:hidden" action="/dashboard/articles">
          <Input
            className="pr-7"
            name="q"
            aria-label="সংবাদ খুঁজুন"
            placeholder="সংবাদ খুঁজুন"
          />
          <button
            className="absolute top-[9px] right-[7px]"
            aria-label="Search"
          >
            <Search size={14} />
          </button>
        </form>
      )}
      <Pop.Root>
        <Pop.Trigger asChild>
          <Button
            type="button"
            aria-label="Newsroom notifications"
            variant="ghost"
            size="icon"
          >
            <Bell />
            {review.length > 0 && (
              <span className="size-1.5 rounded-full bg-news-red" />
            )}
          </Button>
        </Pop.Trigger>
        <Pop.Portal>
          <Pop.Content
            align="end"
            className="z-40 max-w-[320px] rounded-lg border border-[#ddd] bg-white p-[14px] shadow-[0_5px_20px_#0001]"
          >
            <strong>পর্যালোচনার অপেক্ষায়</strong>
            {review.length ? (
              review.map((x) => (
                <Link
                  key={x.id}
                  className="flex items-center justify-between gap-2.5 border-t border-[#eee] py-[9px] tabular-nums"
                  href={"/dashboard/articles/" + x.id + "/edit"}
                >
                  {x.title}
                </Link>
              ))
            ) : (
              <p>নতুন সংবাদ নেই।</p>
            )}
          </Pop.Content>
        </Pop.Portal>
      </Pop.Root>
    </div>
  );
}
