import Link from "next/link";
import { normalizeParams } from "@/lib/format";
import { Plus } from "lucide-react";
import { allowed, requireUser } from "@/lib/auth";
import { createActions, englishStatuses } from "@/lib/dashboard-labels";
import { modules, type Module } from "@/lib/modules";
import { bn, type Params } from "@/lib/format";
import { managementRows } from "@/server/manage";
import { Button } from "@/components/ui/button";
import Pagination from "@/components/common/Pagination";
import CampaignReport from "@/components/dashboard/ads/CampaignReport";
import { db } from "@/lib/db";
import OrderEditor from "./OrderEditor";
import RecordsTable from "./RecordsTable";
export default async function ManagementPage({
  k,
  p: rawParams,
}: {
  k: Module;
  p: Params;
}) {
  const p = normalizeParams(rawParams);
  const u = await requireUser(modules[k][1]),
    { rows, total, page } = await managementRows(k, p, u);
  const base = "/dashboard/" + k;
  return (
    <>
      <div className="mb-5 flex items-center justify-between gap-3 compact:flex-wrap">
        <div>
          <h1 className="text-[clamp(25px,2.4vw,36px)] font-[650]">
            {modules[k][0]}
          </h1>
          <small className="text-[14px] text-news-muted">
            {bn(total)}টি রেকর্ড
          </small>
        </div>
        {createActions[k] && (
          <Button asChild>
            <Link href={base + "/new"}>
              <Plus />
              {createActions[k]}
            </Link>
          </Button>
        )}
      </div>
      {k === "articles" && (
        <nav className="my-[15px] flex gap-[3px] overflow-auto">
          {[
            ["", "All"],
            ["PUBLISHED", englishStatuses.PUBLISHED],
            ["SCHEDULED", englishStatuses.SCHEDULED],
            ["DRAFT", englishStatuses.DRAFT],
            ["IN_REVIEW", englishStatuses.IN_REVIEW],
            ["mine", "My Articles"],
            ["TRASHED", englishStatuses.TRASHED],
          ].map(([v, label]) => (
            <Link
              className="rounded-[5px] px-2.5 py-1.5 whitespace-nowrap aria-[current=page]:bg-[#fbecef] aria-[current=page]:text-[#a4122a]"
              key={v}
              aria-current={(p.tab || "") === v ? "page" : undefined}
              href={base + (v ? "?tab=" + v : "")}
            >
              {label}
            </Link>
          ))}
        </nav>
      )}
      {k === "ads" && <CampaignReport params={p} />}
      {(k === "menus" || k === "sections") && (
        <OrderEditor
          kind={k}
          items={await db.block.findMany({
            where: { kind: k },
            select: { id: true, title: true, active: true },
            orderBy: [{ position: "asc" }, { id: "asc" }],
          })}
        />
      )}
      <RecordsTable
        k={k}
        rows={rows}
        params={p}
        publish={allowed(u, "article.publish")}
      />
      <Pagination english page={page} total={total} params={p} path={base} />
    </>
  );
}
