import Overview from "@/components/dashboard/overview/Overview";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ days?: string }>;
}) {
  return <Overview range={(await searchParams).days === "30" ? 30 : 7} />;
}
