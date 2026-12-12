import Link from "next/link";
import Brand from "@/components/common/Brand";
import { navigation, blocks } from "@/lib/news";
import MenuLinks from "./MenuLinks";
import FooterGroup from "./FooterGroup";
import Subscribe from "./Subscribe";
export default async function Footer() {
  const [cats, pages, menu, settings] = await Promise.all([
    navigation(),
    blocks("pages"),
    blocks("menus"),
    blocks("settings"),
  ]);
  return (
    <footer className="border-t-[5px] border-news-red bg-[#171719] pt-8 pb-[13px] text-[#dbdbda]">
      <div className="mx-auto w-full max-w-[1320px] px-[clamp(16px,3.2vw,47px)] compact:px-[15px]">
        <div className="flex items-center justify-between gap-[14px] compact:grid compact:gap-[15px]">
          <Brand compact inverse />
          {settings.some((x) => x.slug === "newsletter") && <Subscribe />}
        </div>
        <div className="footer-cols [&_a]:mr-[17px] [&_a]:inline-block [&_a]:text-[15px] [&_a]:text-[#c5c5c5] my-[22px] grid grid-cols-[2fr_1fr_1fr] gap-8 border-y border-[#39393b] py-5 compact:block compact:grid-cols-[1fr_1fr] compact:gap-[15px] phone:gap-2.5">
          <FooterGroup title="সংবাদ বিভাগ">
            {cats
              .filter((c) => !c.parentId && c.footer)
              .map((c) => (
                <Link key={c.id} href={"/category/" + c.slug}>
                  {c.name}
                </Link>
              ))}
          </FooterGroup>
          <FooterGroup title="সংবাদপত্র">
            {pages.map((p) => (
              <Link key={p.id} href={"/" + p.slug}>
                {p.title}
              </Link>
            ))}
            <Link href="/our-team">সংবাদকর্মী</Link>
            <Link href="/advertise">বিজ্ঞাপন</Link>
            <Link href="/contact">যোগাযোগ</Link>
            <Link href="/submit-news">সংবাদ পাঠান</Link>
          </FooterGroup>
          <FooterGroup title="আরও পড়ুন">
            <Link href="/archive">আর্কাইভ</Link>
            <Link href="/region">আঞ্চলিক সংবাদ</Link>
            <Link href="/videos">ভিডিও</Link>
            <Link href="/photos">ছবি</Link>
            <MenuLinks items={menu.filter((m) => m.target === "footer")} />
            <Link href="/epaper">ই-পেপার</Link>
          </FooterGroup>
        </div>
        <div className="mb-[14px] flex flex-wrap items-center gap-2.5 text-[14px]">
          {settings
            .filter(
              (x) =>
                ["description", "contact-info", "publisher"].includes(x.slug) &&
                x.body,
            )
            .map((x) => (
              <p key={x.id}>{x.body}</p>
            ))}
          <form
            className="flex gap-2 border border-[#555] px-2.5 py-[5px]"
            action="/search"
          >
            <input
              className="min-w-0"
              name="q"
              placeholder="সংবাদ খুঁজুন"
              aria-label="ফুটারে সংবাদ খুঁজুন"
            />
            <button className="border-l border-[#555] pl-2">খুঁজুন</button>
          </form>
        </div>
        <div className="flex items-center justify-between gap-[14px] text-[13px] text-[#aaa] compact:gap-1.5 compact:text-[11px]">
          <span className="mr-auto">
            © {new Date().getFullYear()} Nazmul DEMO NEWS
          </span>
          <Link href="/dashboard">নিউজরুম</Link>
          <a href="#top">উপরে ফিরুন ↑</a>
        </div>
      </div>
    </footer>
  );
}
