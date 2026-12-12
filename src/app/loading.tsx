import { Skeleton } from "@/components/ui/skeleton";
export default function Loading() {
  return (
    <main
      className="mx-auto w-full max-w-[1320px] px-[clamp(16px,3.2vw,47px)] compact:px-[15px] pt-[30px] pb-[50px]"
      aria-label="লোড হচ্ছে"
    >
      <Skeleton className="h-12 w-1/2" />
      <Skeleton className="h-60 mt-6" />
    </main>
  );
}
