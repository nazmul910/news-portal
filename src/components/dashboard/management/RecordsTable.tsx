"use client";
import PublicationTime from "@/components/common/PublicationTime";
import NewsImage from "@/components/common/NewsImage";
import RecordsToolbar from "./RecordsToolbar";
import BulkArticles from "./BulkArticles";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
} from "@/components/ui/dropdown-menu";
import { useState } from "react";
import {
  type ColumnDef,
  useReactTable,
  getCoreRowModel,
  flexRender,
} from "@tanstack/react-table";
import { Columns3, Download } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { type Row, type Module } from "@/lib/modules";
import { bn, type Params } from "@/lib/format";
import RecordActions from "./RecordActions";
import Link from "next/link";
const columnLabels: Record<string, string> = {
  date: "Date",
  detail: "Details",
  category: "Category",
  status: "Status",
  count: "Count",
};
export default function RecordsTable({
  k,
  rows,
  params,
  publish,
}: {
  k: Module;
  rows: Row[];
  params: Params;
  publish: boolean;
}) {
  const [visibility, show] = useState<Record<string, boolean>>({});
  const [selection, set] = useState<Record<string, boolean>>({});
  const articles = k === "articles";
  const columns: ColumnDef<Row>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          aria-label="Select all on this page"
          checked={
            table.getIsAllRowsSelected() ||
            (table.getIsSomeRowsSelected() && "indeterminate")
          }
          onCheckedChange={(v) => table.toggleAllRowsSelected(!!v)}
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          aria-label={"Select " + row.original.title}
          checked={row.getIsSelected()}
          onCheckedChange={(v) => row.toggleSelected(!!v)}
        />
      ),
    },
    {
      accessorKey: "title",
      header: articles
        ? "সংবাদের শিরোনাম"
        : k === "commenters"
          ? "ইমেইল"
          : "নাম",
      cell: ({ row: { original: r } }) => (
        <div className="flex min-w-[140px] max-w-[370px] items-center gap-[9px] font-semibold whitespace-normal">
          {r.image && (
            <NewsImage
              className="h-9 w-[42px] rounded-[4px] object-cover"
              sizes="45px"
              width={90}
              height={72}
              alt=""
              src={r.image}
            />
          )}
          <div>
            {!["audit", "subscribers", "commenters"].includes(k) ? (
              <Link
                href={
                  "/dashboard/" + k + "/" + encodeURIComponent(r.id) + "/edit"
                }
              >
                {r.title}
              </Link>
            ) : (
              r.title
            )}
            {r.slug && (
              <small className="block text-[10px] wrap-anywhere text-[#83858b]">
                {r.slug}
              </small>
            )}
          </div>
        </div>
      ),
    },
    {
      accessorKey: "date",
      header: "তারিখ",
      cell: ({ row: { original } }) =>
        original.publishedAt ? (
          <PublicationTime value={original.publishedAt} />
        ) : (
          original.date
        ),
    },
    { accessorKey: "detail", header: articles ? "লেখক" : "বিস্তারিত" },
    ...(articles ? [{ accessorKey: "category", header: "বিভাগ" }] : []),
    {
      accessorKey: "status",
      header: "অবস্থা",
      cell: ({ row }) =>
        row.original.status ? (
          <span className="rounded-[20px] border border-[#e1dedd] bg-[#f5f5f6] px-2.5 py-[3px] text-[12px]">
            {row.original.status}
          </span>
        ) : (
          "—"
        ),
    },
    {
      accessorKey: "count",
      header: articles ? "পাঠসংখ্যা" : k === "commenters" ? "মন্তব্য" : "সংখ্যা",
      cell: ({ row }) =>
        row.original.count !== undefined ? bn(row.original.count) : "—",
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => <RecordActions row={row.original} k={k} />,
    },
  ];
  // TanStack exposes a mutable table instance. Keep this component outside React Compiler memoization.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: rows,
    columns,
    getRowId: (r) => r.id,
    getCoreRowModel: getCoreRowModel(),
    onRowSelectionChange: set,
    onColumnVisibilityChange: show,
    state: { rowSelection: selection, columnVisibility: visibility },
  });
  function download() {
    const selected = table.getSelectedRowModel().rows;
    const records = selected.length ? selected.map((x) => x.original) : rows;
    const csv = (x: unknown) =>
      '"' +
      String(x ?? "")
        .replace(/^[=+@-]/, "'$&")
        .replaceAll('"', '""') +
      '"';
    const output = [
      ["নাম", "তারিখ", "বিবরণ", "অবস্থা", "সংখ্যা"],
      ...records.map((r) => [r.title, r.date, r.detail, r.status, r.count]),
    ]
      .map((line) => line.map(csv).join(","))
      .join("\r\n");
    const url = URL.createObjectURL(
        new Blob(["\uFEFF", output], { type: "text/csv;charset=utf-8" }),
      ),
      a = document.createElement("a");
    a.href = url;
    a.download = "demo-" + k + ".csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const selectedIds = table.getSelectedRowModel().rows.map((row) => row.id);
  return (
    <div className="rounded-xl border border-border bg-white shadow-sm">
      <RecordsToolbar k={k} params={params}>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" type="button">
              <Columns3 />
              Columns
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {table
              .getAllLeafColumns()
              .filter((c) => !["select", "actions", "title"].includes(c.id))
              .map((c) => (
                <DropdownMenuCheckboxItem
                  key={c.id}
                  checked={c.getIsVisible()}
                  onCheckedChange={(v) => c.toggleVisibility(v)}
                >
                  {articles && c.id === "detail"
                    ? "Author"
                    : articles && c.id === "count"
                      ? "Views"
                      : columnLabels[c.id]}
                </DropdownMenuCheckboxItem>
              ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <Button
          disabled={!rows.length}
          type="button"
          variant="outline"
          onClick={download}
        >
          <Download />
          Export CSV
        </Button>
      </RecordsToolbar>
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 border-b border-rose-100 bg-rose-50 px-4 py-2 text-sm text-rose-900">
          <span role="status" className="font-medium">
            {selectedIds.length} selected
          </span>
          {articles && (
            <BulkArticles
              ids={selectedIds}
              publish={publish}
              onDone={() => set({})}
            />
          )}
        </div>
      )}
      <div className="overflow-hidden rounded-b-xl">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id}>
                {group.headers.map((h) => (
                  <TableHead
                    className="bg-[#fafafa] px-3 py-2.5 text-[14px] [&:has([role=checkbox])]:pr-3 font-semibold text-[#565961]"
                    key={h.id}
                  >
                    {flexRender(h.column.columnDef.header, h.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map((r) => (
              <TableRow
                key={r.id}
                data-state={r.getIsSelected() ? "selected" : undefined}
              >
                {r.getVisibleCells().map((c) => (
                  <TableCell
                    className="px-3 py-2.5 text-[14px] [&:has([role=checkbox])]:pr-3 nth-4:max-w-[200px] nth-4:overflow-hidden nth-4:text-ellipsis"
                    key={c.id}
                  >
                    {flexRender(c.column.columnDef.cell, c.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {!rows.length && (
          <p className="p-9 text-center text-[#666]">কোনো রেকর্ড পাওয়া যায়নি।</p>
        )}
      </div>
    </div>
  );
}
