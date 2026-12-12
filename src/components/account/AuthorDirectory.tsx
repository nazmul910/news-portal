import Link from "next/link";
import { db } from "@/lib/db";
import { visible } from "@/lib/news";
import { bn } from "@/lib/format";
export default async function AuthorDirectory() {
  const filter = await visible(),
    authors = await db.user.findMany({
      where: { articles: { some: filter } },
      select: {
        id: true,
        name: true,
        designation: true,
        _count: { select: { articles: { where: filter } } },
      },
      orderBy: { name: "asc" },
    });
  return (
    <main className="mx-auto w-full max-w-[1320px] px-[clamp(16px,3.2vw,47px)] compact:px-[15px] pt-[30px] pb-[50px]">
      <h1 className="my-2.5 font-news-serif text-[clamp(30px,3.6vw,48px)] leading-[1.45] font-bold">
        আমাদের সংবাদকর্মী
      </h1>
      <div className="grid grid-cols-4 gap-5 tablet:grid-cols-3 compact:grid-cols-2 compact:gap-[13px]">
        {authors.map((a) => (
          <Link
            className="rounded-[10px] border border-[#e1e2e6] bg-white shadow-[0_2px_4px_#15162204] mb-4 min-w-0 p-[18px] compact:p-[14px]"
            key={a.id}
            href={"/author/" + a.id}
          >
            <h2 className="text-[20px] font-semibold">{a.name}</h2>
            <p>{a.designation || "সংবাদকর্মী"}</p>
            <small className="text-[#75777c]">
              {bn(a._count.articles)}টি প্রতিবেদন
            </small>
          </Link>
        ))}
      </div>
    </main>
  );
}
