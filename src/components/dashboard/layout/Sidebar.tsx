"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Newspaper,
  Layers,
  Tags,
  Images,
  PanelsTopLeft,
  Menu,
  FileText,
  Megaphone,
  Users,
  ShieldCheck,
  Mail,
  MailOpen,
  Settings,
  History,
  ChevronRight,
  ArrowUpRight,
  PanelLeft,
} from "lucide-react";
import { navigationLabels } from "@/lib/dashboard-labels";
import { modules, type Module } from "@/lib/modules";
import type { Branch } from "@/lib/tree";
import CategoryTree from "@/components/common/CategoryTree";
import TopTools from "./TopTools";
import Brand from "@/components/common/Brand";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from "@/components/ui/sheet";
import { ControlLanguageProvider } from "@/components/common/ControlLanguage";
import ProfileMenu from "./ProfileMenu";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
const icons = {
  locations: Layers,
  epaper: Newspaper,
  assignments: FileText,
  articles: Newspaper,
  categories: Layers,
  tags: Tags,
  media: Images,
  sections: PanelsTopLeft,
  menus: Menu,
  pages: FileText,
  ads: Megaphone,
  users: Users,
  roles: ShieldCheck,
  inbox: Mail,
  commenters: ShieldCheck,
  subscribers: MailOpen,
  settings: Settings,
  audit: History,
};
export default function Sidebar({
  rows,
  perms,
  name,
  portrait,
  children,
  review,
}: {
  review: { id: string; title: string }[];
  rows: Branch[];
  perms: string[];
  name: string;
  portrait: string;
  children: React.ReactNode;
}) {
  const [collapsed, collapse] = useState(false),
    [tree, setTree] = useState(false),
    [mobile, setMobile] = useState(false);
  const path = usePathname();
  const permitted = (k: Module) =>
    perms.includes("*") || perms.includes(modules[k][1]);
  const close = () => setMobile(false);
  const activeClass = " bg-[#fbedef] text-news-red hover:bg-[#fbedef]";
  const linkClass =
    "sidebar-collapsed:my-0.5 sidebar-collapsed:justify-center sidebar-collapsed:px-0 flex min-h-[38px] items-center gap-2.5 rounded-[6px] px-2.5 font-medium whitespace-nowrap text-[#4b4e53] hover:bg-[#f6f6f6]";
  const sidebar = (
    <>
      <div className="sidebar-collapsed:px-0 sidebar-collapsed:py-[15px] border-b border-news-line px-[19px] py-[21px]">
        <Brand compact />
        <Link
          className="hidden size-[34px] place-items-center rounded-[7px] bg-news-red font-masthead text-[25px] leading-[normal] font-bold text-white sidebar-collapsed:mx-auto sidebar-collapsed:grid"
          href="/"
          aria-label="DEMO NEWS home"
        >
          D
        </Link>
      </div>
      <div className="side-scroll [&_.cat-tree]:text-[13px] [&_.cat-tree]:text-[#666] sidebar-collapsed:overflow-x-hidden sidebar-collapsed:px-[7px] sidebar-collapsed:py-2.5 flex-1 overflow-auto p-3">
        <small className="sidebar-collapsed:hidden mx-2.5 mt-[15px] mb-1.5 block text-[10px] font-semibold tracking-[1.7px] text-[#777]">
          নিউজরুম
        </small>
        <Link
          onClick={close}
          className={linkClass + (path === "/dashboard" ? activeClass : "")}
          title="Overview"
          aria-label="Overview"
          href="/dashboard"
        >
          <LayoutDashboard className="size-[17px] sidebar-collapsed:size-5" />
          <span className="sidebar-collapsed:hidden">Overview</span>
        </Link>
        {(
          [
            ["সম্পাদনা", ["articles", "categories", "tags", "media"]],
            [
              "ব্যবস্থাপনা",
              [
                "sections",
                "menus",
                "pages",
                "locations",
                "epaper",
                "assignments",
                "ads",
                "users",
                "roles",
                "inbox",
                "commenters",
                "subscribers",
                "settings",
                "audit",
              ],
            ],
          ] as [string, Module[]][]
        ).map(
          ([group, keys]) =>
            keys.some(permitted) && (
              <div key={group}>
                <small className="sidebar-collapsed:hidden mx-2.5 mt-[15px] mb-1.5 block text-[10px] font-semibold tracking-[1.7px] text-[#777]">
                  {group}
                </small>
                {keys.filter(permitted).map((k) => {
                  const Icon = icons[k];
                  return (
                    <div key={k}>
                      <div
                        className={
                          linkClass +
                          (path.startsWith("/dashboard/" + k)
                            ? activeClass
                            : "")
                        }
                      >
                        <Link
                          className="sidebar-collapsed:justify-center flex min-h-[38px] flex-1 items-center gap-2.5"
                          onClick={close}
                          title={navigationLabels[k]}
                          aria-label={navigationLabels[k]}
                          href={"/dashboard/" + k}
                        >
                          <Icon className="size-[17px] sidebar-collapsed:size-5" />
                          <span className="sidebar-collapsed:hidden">
                            {navigationLabels[k]}
                          </span>
                        </Link>
                        {k === "categories" && rows.length > 0 && (
                          <button
                            className="p-2 sidebar-collapsed:hidden"
                            aria-label="Category list"
                            aria-expanded={tree}
                            onClick={() => setTree(!tree)}
                          >
                            <ChevronRight
                              size={15}
                              className={
                                tree
                                  ? "rotate-90 transition-transform duration-200"
                                  : "transition-transform duration-200"
                              }
                            />
                          </button>
                        )}
                      </div>
                      {k === "categories" && (
                        <div
                          className={
                            "sidebar-collapsed:hidden grid transition-[grid-template-rows] duration-[220ms] ease-[ease] " +
                            (tree ? "grid-rows-[1fr]" : "grid-rows-[0fr]")
                          }
                          inert={!tree}
                        >
                          <div className="overflow-hidden">
                            <CategoryTree
                              rows={rows}
                              prefix="/dashboard/articles?category="
                              onNavigate={close}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ),
        )}
      </div>
      <Link
        className="sidebar-collapsed:justify-center sidebar-collapsed:px-0 m-3 flex justify-between border-t border-news-line px-2 py-[14px]"
        title="View Website"
        aria-label="View Website"
        href="/"
      >
        <span className="sidebar-collapsed:hidden">View Website</span>{" "}
        <ArrowUpRight size={16} />
      </Link>
    </>
  );
  return (
    <ControlLanguageProvider value="en">
      <div
        data-collapsed={collapsed}
        className="admin-shell data-[collapsed=true]:grid-cols-[68px_minmax(0,1fr)] grid min-h-screen grid-cols-[225px_minmax(0,1fr)] bg-[#f5f6f8] font-newsroom text-[15px] leading-[1.55] transition-[grid-template-columns] duration-[220ms] ease-[ease] tablet:grid-cols-[195px_minmax(0,1fr)] compact:block"
      >
        <aside
          id="newsroom-sidebar"
          data-sidebar-collapsed={collapsed}
          className="sticky top-0 flex h-screen flex-col overflow-hidden border-r border-news-line bg-white compact:hidden"
        >
          {sidebar}
        </aside>
        <div className="min-w-0">
          <header className="sticky top-0 z-15 flex h-[65px] items-center gap-[9px] border-b border-news-line bg-white px-[22px] text-[#52545a] tablet:px-2.5 compact:h-[53px]">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  className="compact:hidden"
                  variant="ghost"
                  size="icon"
                  onClick={() => collapse(!collapsed)}
                  aria-label="Toggle sidebar"
                  aria-expanded={!collapsed}
                  aria-controls="newsroom-sidebar"
                >
                  <PanelLeft />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Toggle sidebar</TooltipContent>
            </Tooltip>
            <Sheet open={mobile} onOpenChange={setMobile}>
              <SheetTrigger asChild>
                <Button
                  className="hidden compact:inline-flex"
                  variant="ghost"
                  size="icon"
                  aria-label="Open menu"
                >
                  <Menu />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="left"
                className="flex flex-col overflow-hidden bg-white compact:w-[260px] compact:gap-0"
              >
                <SheetTitle className="sr-only">নিউজরুম মেনু</SheetTitle>
                {sidebar}
              </SheetContent>
            </Sheet>
            <span className="phone:text-[12px]">
              নিউজরুম <b className="px-[5px] text-[#ccc]">/</b>{" "}
              {modules[path.split("/")[2] as Module]?.[0] || "ওভারভিউ"}
            </span>
            <TopTools review={review} canSearch={permitted("articles")} />
            <ProfileMenu
              name={name}
              portrait={portrait}
              canUpload={permitted("media")}
            />
          </header>
          <main className="admin-main [&_time]:tabular-nums mx-auto max-w-[1620px] p-[clamp(16px,2.4vw,36px)] compact:px-3 compact:py-4">
            {children}
          </main>
        </div>
      </div>
    </ControlLanguageProvider>
  );
}
