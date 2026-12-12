"use client";
import { useEnglishControls } from "@/components/common/ControlLanguage";
import { useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Branch } from "@/lib/tree";

type LevelProps = {
  childrenByParent: Map<string | null, Branch[]>;
  parent: string | null;
  prefix: string;
  pathname: string;
  onNavigate?: () => void;
};
function CategoryLevel({
  childrenByParent,
  parent,
  prefix,
  pathname,
  onNavigate,
}: LevelProps) {
  // Keep a visited level mounted while its closing transition runs.
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const english = useEnglishControls();
  return (
    <ul className="cat-tree m-0 list-none p-0 in-[.cat-tree]:ml-3 in-[.cat-tree]:border-l in-[.cat-tree]:border-[#aaa5] in-[.cat-tree]:pl-2">
      {(childrenByParent.get(parent) || []).map((category) => {
        const branch = childrenByParent.has(category.id),
          open = expanded[category.id] === true;
        const href = prefix + encodeURIComponent(category.slug);
        return (
          <li key={category.id}>
            <div className="flex items-center border-b border-[#8882]">
              <Link
                className="flex-1 px-2 py-1.5 aria-[current=page]:font-semibold aria-[current=page]:text-news-red in-[.news-drawer]:aria-[current=page]:text-[#ffa0ae]"
                onClick={onNavigate}
                href={href}
                aria-current={pathname === href ? "page" : undefined}
              >
                {category.name}
              </Link>
              {branch && (
                <button
                  className="p-2"
                  type="button"
                  aria-expanded={open}
                  aria-label={
                    english
                      ? "Subcategories of " + category.name
                      : category.name + " উপবিভাগ"
                  }
                  onClick={() =>
                    setExpanded((current) => ({
                      ...current,
                      [category.id]: !current[category.id],
                    }))
                  }
                >
                  <ChevronRight
                    size={15}
                    className={
                      open
                        ? "rotate-90 transition-transform duration-200"
                        : "transition-transform duration-200"
                    }
                  />
                </button>
              )}
            </div>
            {branch && (
              <div
                className={
                  "grid transition-[grid-template-rows] duration-[220ms] ease-[ease] " +
                  (open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")
                }
                inert={!open}
              >
                <div className="overflow-hidden">
                  {category.id in expanded && (
                    <CategoryLevel
                      childrenByParent={childrenByParent}
                      parent={category.id}
                      prefix={prefix}
                      pathname={pathname}
                      onNavigate={onNavigate}
                    />
                  )}
                </div>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
export default function CategoryTree({
  rows,
  onNavigate,
  prefix = "/category/",
}: {
  rows: Branch[];
  onNavigate?: () => void;
  prefix?: string;
}) {
  const pathname = usePathname();
  const childrenByParent = useMemo(() => {
    const index = new Map<string | null, Branch[]>();
    for (const row of rows) {
      const siblings = index.get(row.parentId);
      if (siblings) siblings.push(row);
      else index.set(row.parentId, [row]);
    }
    return index;
  }, [rows]);
  return (
    <CategoryLevel
      childrenByParent={childrenByParent}
      parent={null}
      prefix={prefix}
      pathname={pathname}
      onNavigate={onNavigate}
    />
  );
}
