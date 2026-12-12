"use client";

import { useId } from "react";
import { Mail, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { subscribe } from "@/server/reader-actions";
export default function Subscribe() {
  const inputId = useId();
  return (
    <div>
      <form
        className="flex items-center justify-between gap-[14px] border border-[#525255] px-2.5 py-1.5 compact:text-[14px]"
        action={async (f) => {
          const r = await subscribe(f);
          if (r.error) toast.error(r.error);
          else {
            toast.success("সাবস্ক্রিপশন সংরক্ষিত হয়েছে");
          }
        }}
      >
        <label className="flex items-center gap-[7px]" htmlFor={inputId}>
          <Mail className="phone:hidden" size={17} /> নিউজলেটার
        </label>
        <input
          className="w-40 border-l border-[#555] pl-[9px] outline-none compact:w-[130px]"
          id={inputId}
          required
          type="email"
          name="email"
          placeholder="আপনার ইমেইল"
        />
        <button aria-label="সাবস্ক্রাইব">
          <ArrowRight size={18} />
        </button>
      </form>
    </div>
  );
}
