import { db } from "@/lib/db";
import { bn } from "@/lib/format";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Pagination from "@/components/common/Pagination";
import { pageNumber, type Params } from "@/lib/format";
export default async function CampaignReport({ params }: { params: Params }) {
  const page = pageNumber(params.reports);
  const all = await db.block.groupBy({
    by: ["campaign", "advertiser"],
    where: { kind: "ads" },
    _sum: { clicks: true, impressions: true },
    _count: true,
    orderBy: [{ campaign: "asc" }, { advertiser: "asc" }],
  });
  if (!all.length) return null;
  return (
    <section className="rounded-[10px] border border-[#e1e2e6] bg-white shadow-[0_2px_4px_#15162204] mb-4 min-w-0 p-[18px] compact:p-[14px]">
      <h2 className="text-[20px] font-semibold">ক্যাম্পেইন রিপোর্ট</h2>
      <Table>
        <TableHeader>
          <TableRow>
            {[
              "ক্যাম্পেইন",
              "বিজ্ঞাপনদাতা",
              "বিজ্ঞাপন",
              "প্রদর্শন",
              "ক্লিক",
              "ক্লিকের হার",
            ].map((t) => (
              <TableHead key={t}>{t}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {all.slice((page - 1) * 12, page * 12).map((a) => (
            <TableRow key={JSON.stringify([a.advertiser, a.campaign])}>
              <TableCell>{a.campaign || "সাধারণ"}</TableCell>
              <TableCell>{a.advertiser || "—"}</TableCell>
              <TableCell>{bn(a._count)}</TableCell>
              <TableCell>{bn(a._sum.impressions || 0)}</TableCell>
              <TableCell>{bn(a._sum.clicks || 0)}</TableCell>
              <TableCell>
                {bn(
                  a._sum.impressions
                    ? Math.round(
                        ((a._sum.clicks || 0) * 10000) / a._sum.impressions,
                      ) / 100
                    : 0,
                )}
                %
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Pagination
        page={page}
        total={all.length}
        params={params}
        pageKey="reports"
      />
    </section>
  );
}
