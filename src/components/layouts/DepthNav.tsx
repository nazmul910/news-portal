import Link from "next/link";
import type { Branch } from "@/lib/tree";
export default function DepthNav({
  rows,
  parent,
}: {
  rows: Branch[];
  parent: string;
}) {
  return (
    <div className="nav-pop in-[.nav-pop]:left-full in-[.nav-pop]:top-0 in-[.nav-item:hover]:block in-[.nav-item:focus-within]:block absolute top-full left-0 hidden min-w-[150px] bg-[#202020]">
      {rows
        .filter((c) => c.parentId === parent)
        .map((c) => (
          <div className="nav-item relative" key={c.id}>
            <Link
              className="block h-auto px-3 py-[7px] text-[16px] font-semibold whitespace-nowrap compact:text-[15px]"
              href={"/category/" + c.slug}
            >
              {c.name}
              {rows.some((x) => x.parentId === c.id) ? " ›" : ""}
            </Link>
            {rows.some((x) => x.parentId === c.id) && (
              <DepthNav rows={rows} parent={c.id} />
            )}
          </div>
        ))}
    </div>
  );
}
