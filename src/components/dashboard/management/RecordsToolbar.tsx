import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronDown, Search, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { englishStatuses } from "@/lib/dashboard-labels";
import type { Params } from "@/lib/format";
import type { Module } from "@/lib/modules";

const selectClass =
  "h-9 w-full cursor-pointer rounded-md border border-input bg-white px-2 text-sm text-foreground focus-visible:outline-ring";

export default function RecordsToolbar({
  k,
  params,
  children,
}: {
  k: Module;
  params: Params;
  children: ReactNode;
}) {
  const articles = k === "articles";
  const filterCount = [
    params.order,
    ...(articles
      ? [params.status, params.from, params.to, params.category]
      : []),
  ].filter(Boolean).length;
  const base = "/dashboard/" + k;
  const retained = new URLSearchParams();
  if (params.q) retained.set("q", params.q);
  if (params.tab) retained.set("tab", params.tab);
  return (
    <Collapsible className="border-b border-border">
      <form action={base} role="search" aria-label="Search records">
        <div className="flex flex-wrap items-center gap-2 p-3 sm:gap-3 sm:p-4">
          <div className="flex w-full items-center gap-2 sm:w-auto sm:min-w-60 sm:max-w-md sm:flex-1">
            <div className="relative min-w-0 flex-1">
              <Search
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                type="search"
                name="q"
                aria-label="Search records"
                placeholder={articles ? "Search articles…" : "Search records…"}
                defaultValue={params.q}
                className="bg-white pl-9"
              />
            </div>
            <Button type="submit">Search</Button>
          </div>
          {params.tab && <input type="hidden" name="tab" value={params.tab} />}
          {params.category && (
            <input type="hidden" name="category" value={params.category} />
          )}
          <CollapsibleTrigger asChild>
            <Button
              type="button"
              variant="outline"
              className="group data-[state=open]:border-rose-300 data-[state=open]:bg-rose-50 data-[state=open]:text-primary"
            >
              <SlidersHorizontal /> Filters
              {filterCount > 0 && (
                <span
                  aria-label={filterCount + " active filters"}
                  className="rounded-full bg-primary px-1.5 text-xs leading-5 text-white"
                >
                  {filterCount}
                </span>
              )}
              <ChevronDown className="size-3.5 transition-transform group-data-[state=open]:rotate-180" />
            </Button>
          </CollapsibleTrigger>
          <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
            {children}
          </div>
        </div>
        <CollapsibleContent
          forceMount
          className="border-t border-border bg-zinc-50/80 px-3 py-4 data-[state=closed]:hidden sm:px-4"
        >
          <div className="flex flex-wrap items-end gap-3">
            <label className="grid w-full gap-1.5 text-sm font-medium sm:w-40">
              Sort by
              <select
                name="order"
                defaultValue={params.order}
                className={selectClass}
              >
                <option value="">Default order</option>
                <option value="az">Name (A–Z)</option>
                <option value="za">Name (Z–A)</option>
              </select>
            </label>
            {articles && (
              <>
                <label className="grid w-full gap-1.5 text-sm font-medium sm:w-44">
                  Status
                  <select
                    name="status"
                    defaultValue={params.status}
                    className={selectClass}
                  >
                    <option value="">All statuses</option>
                    {Object.entries(englishStatuses).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
                {(["from", "to"] as const).map((name) => (
                  <label
                    key={name}
                    className="grid min-w-0 flex-1 basis-32 gap-1.5 text-sm font-medium sm:max-w-40"
                  >
                    {name === "from" ? "Start date" : "End date"}
                    <Input
                      type="date"
                      name={name}
                      defaultValue={params[name]}
                      className="bg-white"
                    />
                  </label>
                ))}
              </>
            )}
            <div className="flex items-center gap-2">
              <Button type="submit">Apply filters</Button>
              <Button asChild variant="ghost">
                <Link href={retained.size ? base + "?" + retained : base}>
                  Clear filters
                </Link>
              </Button>
            </div>
          </div>
        </CollapsibleContent>
      </form>
    </Collapsible>
  );
}
