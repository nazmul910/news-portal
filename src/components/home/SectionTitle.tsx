import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
export default function SectionTitle({
  singleRule = false,
  title,
  href,
}: {
  singleRule?: boolean;
  title: string;
  href?: string;
}) {
  return (
    <div className="mt-[30px] mb-4 flex items-center gap-4 compact:mt-5 compact:mb-3">
      <h2 className="font-news-serif text-[clamp(23px,2.3vw,31px)] leading-[1.45] font-bold whitespace-nowrap before:mr-2.5 before:inline-block before:h-[0.85em] before:w-[5px] before:bg-news-red">
        {title}
      </h2>
      <i
        className={
          "flex-1 border-t border-t-[#b7b6b4] " +
          (singleRule ? "h-px" : "h-1 border-b border-b-[#deddda]")
        }
      />
      {href && (
        <Link className="flex items-center gap-1 text-[14px]" href={href}>
          সব দেখুন <ArrowUpRight size={15} />
        </Link>
      )}
    </div>
  );
}
