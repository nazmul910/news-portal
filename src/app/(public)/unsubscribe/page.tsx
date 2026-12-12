import { normalizeParams } from "@/lib/format";
import { unsubscribe } from "@/server/reader-actions";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; done?: string }>;
}) {
  const { token, done } = normalizeParams(await searchParams);
  return (
    <main className="mx-auto w-full max-w-[1320px] px-[clamp(16px,3.2vw,47px)] compact:px-[15px] pt-[30px] pb-[50px]">
      <h1 className="my-2.5 font-news-serif text-[clamp(30px,3.6vw,48px)] leading-[1.45] font-bold">
        নিউজলেটার
      </h1>
      {done ? (
        <p>সাবস্ক্রিপশন বাতিল হয়েছে।</p>
      ) : token ? (
        <form
          action={async () => {
            "use server";
            await unsubscribe(token);
            redirect("/unsubscribe?done=1");
          }}
        >
          <Button>সাবস্ক্রিপশন বাতিল করুন</Button>
        </form>
      ) : (
        <p>ইমেইলে পাওয়া ব্যক্তিগত লিংক ব্যবহার করুন।</p>
      )}
    </main>
  );
}
