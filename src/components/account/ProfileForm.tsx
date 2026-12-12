"use client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { updateProfile } from "@/server/reader-actions";
export default function ProfileForm({ name }: { name: string }) {
  return (
    <form
      className="my-5 flex flex-wrap items-center gap-[9px] border border-news-line bg-news-soft p-4"
      action={async (f) => {
        const r = await updateProfile(f);
        if (r.error) toast.error(r.error);
        else toast.success("নাম সংরক্ষিত হয়েছে");
      }}
    >
      <Input
        className="w-auto min-w-0 compact:w-full"
        aria-label="পাঠকের নাম"
        name="name"
        defaultValue={name}
        required
      />
      <Button>নাম সংরক্ষণ</Button>
    </form>
  );
}
