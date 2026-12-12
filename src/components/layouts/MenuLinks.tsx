import Link from "next/link";
type MenuItem = {
  id: string;
  parentId: string | null;
  link: string;
  title: string;
  newTab: boolean;
};
export default function MenuLinks({
  items,
  parent = null,
}: {
  items: MenuItem[];
  parent?: string | null;
}) {
  return (
    <>
      {items
        .filter((x) => x.parentId === parent)
        .map((x) => {
          const link = (
            <Link
              href={x.link}
              target={x.newTab ? "_blank" : undefined}
              rel={x.newTab ? "noopener noreferrer" : undefined}
            >
              {x.title}
            </Link>
          );
          return items.some((y) => y.parentId === x.id) ? (
            <div
              key={x.id}
              className="custom-branch [.nav-inner>&]:self-center [.nav-inner>&]:px-3 [.nav-inner>&]:whitespace-nowrap in-[.news-drawer]:px-5 relative inline-flex items-center"
            >
              {link}
              <details className="m-0 border-0">
                <summary
                  className="font-semibold list-none p-[5px]"
                  aria-label={x.title + " উপমেনু"}
                >
                  ⌄
                </summary>
                <div className="absolute z-[25] min-w-[155px] bg-[#212123] p-2 text-white">
                  <MenuLinks items={items} parent={x.id} />
                </div>
              </details>
            </div>
          ) : (
            <span
              className="menu-leaf [.nav-inner>&]:self-center [.nav-inner>&]:px-3 [.nav-inner>&]:whitespace-nowrap in-[.news-drawer]:px-5 in-[.custom-branch]:block"
              key={x.id}
            >
              {link}
            </span>
          );
        })}
    </>
  );
}
