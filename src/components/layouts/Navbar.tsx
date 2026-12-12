import Link from "next/link";
import { CalendarDays, House, TrendingUp } from "lucide-react";
import { dateBN } from "@/lib/format";
import { activeTags, blocks, navigation } from "@/lib/news";
import Brand from "@/components/common/Brand";
import NavigationTools from "./NavigationTools";
import DepthNav from "./DepthNav";
import MenuLinks from "./MenuLinks";
import EditionTicker from "./EditionTicker";
export default async function Navbar() {
  const [rows, tags, menu, settings] = await Promise.all([
    navigation(),
    activeTags(),
    blocks("menus"),
    blocks("settings"),
  ]);
  const setting = (slug: string) => settings.find((s) => s.slug === slug);
  const main = rows.filter((c) => !c.parentId && c.navbar);
  const navLink =
    "flex h-[45px] items-center px-[clamp(9px,1.3vw,21px)] text-[16px] font-semibold whitespace-nowrap compact:h-[38px] compact:px-3 compact:text-[15px]";
  return (
    <>
      <header className="border-t-4 border-news-red bg-white compact:sticky compact:top-0 compact:z-[22]">
        <div className="mx-auto w-full max-w-[1320px] px-[clamp(16px,3.2vw,47px)] compact:px-[15px] grid h-[113px] grid-cols-[1fr_auto_1fr] items-center compact:relative compact:flex compact:h-[74px] compact:justify-center">
          <div className="flex items-center gap-2 text-[14px] text-[#353535] compact:hidden">
            <CalendarDays aria-hidden="true" className="text-[#9b1b30]" size={15} />
            <span>{dateBN(new Date(), true)}</span>
          </div>
          <Brand />
          <NavigationTools
            rows={rows.filter((c) => c.navbar)}
            links={menu.filter((m) => m.target === "drawer")}
          />
        </div>
      </header>
      <nav className="sticky top-0 z-20 bg-[#181818] text-white compact:top-[78px]">
        <div className="mx-auto w-full max-w-[1320px] px-[clamp(16px,3.2vw,47px)] nav-inner flex gap-0 min-h-[45px] items-stretch tablet:overflow-x-auto tablet:scrollbar-none compact:min-h-[38px] compact:px-0 [&_a:hover]:bg-[#313131] [&_a:hover]:text-white">
          <Link
            className={navLink + " bg-news-red px-[17px]!"}
            href="/"
            aria-label="প্রচ্ছদ"
          >
            <House size={17} />
          </Link>
          <Link className={navLink} href="/latest">
            সর্বশেষ
          </Link>
          {main.map((c) => (
            <div className="nav-item relative" key={c.id}>
              <Link className={navLink} href={"/category/" + c.slug}>
                {c.name}
              </Link>
              {rows.some((x) => x.parentId === c.id) && (
                <DepthNav parent={c.id} rows={rows.filter((x) => x.navbar)} />
              )}
            </div>
          ))}
          <MenuLinks items={menu.filter((x) => x.target === "primary")} />
        </div>
      </nav>
      {setting("topics") && (
        <div className="mx-auto w-full max-w-[1320px] px-[clamp(16px,3.2vw,47px)] compact:px-[15px] flex min-h-[52px] items-center gap-[13px] overflow-auto scroll-auto whitespace-nowrap scrollbar-none compact:min-h-[45px] compact:gap-2">
          <strong className="flex items-center gap-[7px] border-r border-[#ddd] pr-3 font-semibold text-news-red compact:text-[13px]">
            <TrendingUp size={17} /> আলোচিত
          </strong>
          {tags
            .filter((t) => t.trending)
            .slice(0, 8)
            .map((t) => (
              <Link
                className="rounded-[25px] bg-[#f4f3f1] px-3 py-0.5 text-[14px] compact:text-[13px]"
                href={"/tag/" + t.slug}
                key={t.id}
              >
                {t.name}
              </Link>
            ))}
        </div>
      )}
      {setting("ticker") && <EditionTicker />}
    </>
  );
}
