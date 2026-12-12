import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { bn, pageSize, type Params } from "@/lib/format";
export default function Pagination({
  page,
  total,
  params = {},
  path = "",
  pageKey = "page",
  english = false,
}: {
  pageKey?: string;
  english?: boolean;
  page: number;
  total: number;
  params?: Params;
  path?: string;
}) {
  const n = Math.ceil(total / pageSize);
  if (n <= 1) return null;
  const linkClass =
    "inline-flex h-[31px] min-w-[31px] items-center justify-center rounded-[4px] border border-[#ddd] aria-[current=page]:bg-[#252525] aria-[current=page]:text-white";
  const url = (p: number) => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(params))
      if (v && k !== pageKey) q.set(k, v);
    q.set(pageKey, String(p));
    return path + "?" + q;
  };
  return (
    <nav
      className="my-[18px] flex items-center justify-end gap-1.5"
      aria-label={english ? "Pagination" : "পৃষ্ঠা নির্বাচন"}
    >
      {page > 1 && (
        <Link
          className={linkClass}
          href={url(page - 1)}
          aria-label={english ? "Previous page" : "আগের পৃষ্ঠা"}
        >
          <ChevronLeft size={17} />
        </Link>
      )}
      {Array.from(new Set([1, page - 1, page, page + 1, n]))
        .filter((i) => i > 0 && i <= n)
        .sort((a, b) => a - b)
        .map((i, k, a) => (
          <span key={i}>
            {k > 0 && i - a[k - 1] > 1 && "…"}{" "}
            <Link
              className={linkClass}
              href={url(i)}
              aria-current={i === page ? "page" : undefined}
            >
              {english ? i : bn(i)}
            </Link>
          </span>
        ))}
      {page < n && (
        <Link
          className={linkClass}
          href={url(page + 1)}
          aria-label={english ? "Next page" : "পরের পৃষ্ঠা"}
        >
          <ChevronRight size={17} />
        </Link>
      )}
    </nav>
  );
}
