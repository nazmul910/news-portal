"use client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  preferences,
  passwordChange,
  deleteAccount,
} from "@/server/preferences";
type Choice = { id: string; name: string };
export default function Preferences({
  cats,
  tags,
  initial,
  reader,
}: {
  cats: Choice[];
  tags: Choice[];
  initial: {
    followsCategories: string[];
    followsTags: string[];
    notifications: boolean;
    subscribed: boolean;
  };
  reader: boolean;
}) {
  return (
    <div className="rounded-[10px] border border-[#e1e2e6] bg-white shadow-[0_2px_4px_#15162204] mb-4 min-w-0 p-[18px] compact:p-[14px]">
      <details className="mt-[14px] border-t border-news-line">
        <summary className="py-2.5 font-semibold">পছন্দ ও অনুসরণ</summary>
        <form
          action={async (f) => {
            const r = await preferences(f);
            if (r.error) toast.error(r.error);
            else toast.success("পছন্দ সংরক্ষিত হয়েছে");
          }}
        >
          {[
            ["categories", "বিভাগ", cats, initial.followsCategories],
            ["tags", "ট্যাগ", tags, initial.followsTags],
          ].map(([name, label, items, selected]) => (
            <fieldset key={String(name)}>
              <legend>{String(label)}</legend>
              <div className="grid max-h-[185px] grid-cols-[1fr_1fr] gap-x-2.5 gap-y-1 overflow-auto py-[7px] text-[13px]">
                {(items as Choice[]).map((x) => (
                  <label key={x.id}>
                    <input
                      className="accent-news-red"
                      type="checkbox"
                      name={String(name)}
                      value={x.id}
                      defaultChecked={(selected as string[]).includes(x.id)}
                    />{" "}
                    {x.name}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          <label className="my-2.5 flex items-center gap-2">
            <input
              className="accent-news-red"
              type="checkbox"
              name="newsletter"
              defaultChecked={initial.subscribed}
            />
            নিউজলেটার
          </label>
          <label className="my-2.5 flex items-center gap-2">
            <input
              className="accent-news-red"
              type="checkbox"
              name="notifications"
              defaultChecked={initial.notifications}
            />
            নোটিফিকেশন
          </label>
          <Button>সংরক্ষণ</Button>
        </form>
      </details>
      <details className="mt-[14px] border-t border-news-line">
        <summary className="py-2.5 font-semibold">পাসওয়ার্ড পরিবর্তন</summary>
        <form
          action={async (f) => {
            const r = await passwordChange(f);
            if (r.error) toast.error(r.error);
          }}
        >
          <label className="my-[13px] grid gap-[5px] font-[550]">
            বর্তমান পাসওয়ার্ড
            <Input
              className="font-normal"
              name="old"
              type="password"
              required
            />
          </label>
          <label className="my-[13px] grid gap-[5px] font-[550]">
            নতুন পাসওয়ার্ড
            <Input
              className="font-normal"
              name="new"
              type="password"
              minLength={10}
              required
            />
          </label>
          <Button>পরিবর্তন করুন</Button>
        </form>
      </details>
      {reader && (
        <details className="mt-[14px] border-t border-news-line">
          <summary className="py-2.5 font-semibold">অ্যাকাউন্ট মুছুন</summary>
          <p className="my-2.5">
            আপনার বুকমার্ক, অনুসরণ ও পড়ার ইতিহাস স্থায়ীভাবে মুছে যাবে।
          </p>
          <form
            action={async (f) => {
              const r = await deleteAccount(f);
              if (r.error) toast.error(r.error);
            }}
          >
            <label className="my-[13px] grid gap-[5px] font-[550]">
              নিশ্চিত করতে পাসওয়ার্ড দিন
              <Input
                className="font-normal"
                type="password"
                name="old"
                required
              />
            </label>
            <Button variant="destructive">আমার অ্যাকাউন্ট মুছুন</Button>
          </form>
        </details>
      )}
    </div>
  );
}
