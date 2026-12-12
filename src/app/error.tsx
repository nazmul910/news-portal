"use client";
import { Button } from "@/components/ui/button";
export default function ErrorPage({
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <main className="mx-auto w-full max-w-[1320px] px-[clamp(16px,3.2vw,47px)] compact:px-[15px] pt-[30px] pb-[50px]">
      <h1 className="my-2.5 font-news-serif text-[clamp(30px,3.6vw,48px)] leading-[1.45] font-bold">
        পাতাটি খুলতে সমস্যা হয়েছে
      </h1>
      <Button onClick={reset}>আবার চেষ্টা করুন</Button>
    </main>
  );
}
