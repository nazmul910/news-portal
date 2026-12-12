"use client";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  AreaChart,
  Area,
} from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import type { CSSProperties } from "react";
import { bn } from "@/lib/format";
const palette = [
  "#c8102e",
  "#e77a49",
  "#5197a3",
  "#7872b1",
  "#5d9b76",
  "#e8ba61",
];
type Point = { label: string; articles: number; views: number };
export default function OverviewCharts({
  days,
  categories,
}: {
  days: Point[];
  categories: { name: string; value: number }[];
}) {
  const tooltip = <ChartTooltip content={<ChartTooltipContent />} />;
  return (
    <div className="grid grid-cols-3 gap-[15px] tablet:grid-cols-2 phone:block">
      <section className="rounded-[10px] border border-[#e1e2e6] bg-white shadow-[0_2px_4px_#15162204] mb-4 min-w-0 p-[18px] compact:p-3">
        <h3 className="mb-[13px] text-[17px] font-semibold">
          বিভাগ অনুযায়ী সংবাদ
        </h3>
        {categories.length ? (
          <>
            <ChartContainer
              config={{ value: { label: "সংবাদ" } }}
              className="aspect-auto h-[190px] w-full tabular-nums compact:h-40 phone:h-[185px]"
            >
              <PieChart>
                <Pie
                  data={categories}
                  dataKey="value"
                  nameKey="name"
                  innerRadius="55%"
                  outerRadius="88%"
                  paddingAngle={2}
                >
                  {categories.map((c, i) => (
                    <Cell key={c.name} fill={palette[i % palette.length]} />
                  ))}
                </Pie>
                {tooltip}
              </PieChart>
            </ChartContainer>
            <div className="grid grid-cols-2 gap-x-[9px] gap-y-1 text-[12px]">
              {categories.map((c, i) => (
                <span className="flex items-center gap-1" key={c.name}>
                  <i
                    className="size-[7px] rounded-full bg-(--legend-color)"
                    style={
                      {
                        "--legend-color": palette[i % palette.length],
                      } as CSSProperties
                    }
                  />
                  {c.name} <b className="ml-auto">{bn(c.value)}</b>
                </span>
              ))}
            </div>
          </>
        ) : (
          <p className="p-9 text-center text-[#666]">এখনও সংবাদ নেই</p>
        )}
      </section>
      <section className="rounded-[10px] border border-[#e1e2e6] bg-white shadow-[0_2px_4px_#15162204] mb-4 min-w-0 p-[18px] compact:p-3">
        <h3 className="mb-[13px] text-[17px] font-semibold">
          প্রকাশনার পরিসংখ্যান
        </h3>
        <ChartContainer
          config={{ articles: { label: "প্রকাশিত সংবাদ" } }}
          className="[--color-articles:#cc354b] aspect-auto h-[190px] w-full tabular-nums compact:h-40 phone:h-[185px]"
        >
          <BarChart data={days}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="label" minTickGap={14} />
            <YAxis width={30} allowDecimals={false} />
            {tooltip}
            <Bar
              dataKey="articles"
              fill="var(--color-articles)"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ChartContainer>
        <small className="text-[#75777c]">নির্বাচিত সময়ে প্রকাশিত সংবাদ</small>
      </section>
      <section className="rounded-[10px] border border-[#e1e2e6] bg-white shadow-[0_2px_4px_#15162204] mb-4 min-w-0 p-[18px] compact:p-3">
        <h3 className="mb-[13px] text-[17px] font-semibold">পাঠকের আগমন</h3>
        <ChartContainer
          config={{ views: { label: "পাঠসংখ্যা" } }}
          className="[--color-views:#37897f] aspect-auto h-[190px] w-full tabular-nums compact:h-40 phone:h-[185px]"
        >
          <AreaChart data={days}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="label" minTickGap={14} />
            <YAxis width={30} allowDecimals={false} />
            {tooltip}
            <Area
              dataKey="views"
              stroke="var(--color-views)"
              fill="#e1f1ef"
              strokeWidth={2}
            />
          </AreaChart>
        </ChartContainer>
        <small className="text-[#75777c]">প্রতিবেদন পাতার নথিভুক্ত পাঠ</small>
      </section>
    </div>
  );
}
