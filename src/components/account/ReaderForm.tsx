"use client";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { message } from "@/server/reader-actions";
const titles: Record<string, string> = {
  contact: "যোগাযোগ",
  correction: "সংশোধন জানান",
  "submit-news": "সংবাদ পাঠান",
  advertise: "বিজ্ঞাপনের জন্য যোগাযোগ",
};
export default function ReaderForm({
  kind,
  articleId,
  loggedIn = false,
}: {
  kind: string;
  articleId?: string;
  loggedIn?: boolean;
}) {
  return (
    <form
      className="max-w-[720px] rounded-[10px] border border-[#e1e2e6] bg-white shadow-[0_2px_4px_#15162204] mb-4 min-w-0 p-[18px] compact:p-[14px]"
      action={async (f) => {
        const r = await message(kind, articleId, f);
        if (r.error) toast.error(r.error);
        else toast.success("আপনার বার্তা নিউজরুমে পৌঁছেছে");
      }}
    >
      <h2 className="text-[20px] font-semibold">{titles[kind]}</h2>
      {!loggedIn && (
        <>
          <label className="my-[13px] grid gap-[5px] font-[550]">
            নাম
            <Input className="font-normal" name="name" required />
          </label>
          <label className="my-[13px] grid gap-[5px] font-[550]">
            ইমেইল
            <Input className="font-normal" name="email" type="email" required />
          </label>
        </>
      )}
      <label className="my-[13px] grid gap-[5px] font-[550]">
        বার্তা
        <Textarea
          className="font-normal"
          name="body"
          required
          minLength={5}
          rows={4}
        />
      </label>
      <Button>পাঠান</Button>
    </form>
  );
}
