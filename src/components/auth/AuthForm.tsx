"use client";
import { useState, useActionState } from "react";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import Brand from "@/components/common/Brand";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { authenticate } from "@/server/auth-actions";
export default function AuthForm() {
  const [show, set] = useState(false);
  const [state, action, pending] = useActionState(
    async (_: unknown, f: FormData) => authenticate(f),
    { error: "" },
  );
  return (
    <main className="grid min-h-svh place-items-center border-t-4 border-news-red bg-[#f4f3f1] p-5">
      <div className="rounded-[10px] border border-[#e1e2e6] bg-white shadow-[0_2px_4px_#15162204] w-[min(100%,425px)] p-[38px] phone:p-[22px]">
        <Brand compact />
        <h1 className="my-[25px] font-news-serif text-[28px] leading-[normal] font-bold">
          অ্যাডমিন লগইন
        </h1>
        <form action={action}>
          <label className="my-[13px] grid gap-[5px] font-[550]">
            ইমেইল ঠিকানা
            <Input
              className="font-normal"
              required
              type="email"
              name="email"
              autoComplete="email"
            />
          </label>
          <label className="my-[13px] grid gap-[5px] font-[550]">
            পাসওয়ার্ড
            <span className="relative flex">
              <Input
                required
                className="font-normal pr-10"
                type={show ? "text" : "password"}
                name="password"
                autoComplete="current-password"
              />
              <button
                className="absolute top-2.5 right-2.5"
                type="button"
                aria-label="পাসওয়ার্ড দেখান বা লুকান"
                onClick={() => set(!show)}
              >
                {show ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </span>
          </label>
          {state.error && (
            <p className="text-news-red" role="alert">
              {state.error}
            </p>
          )}
          <Button className="my-2.5 w-full" disabled={pending}>
            প্রবেশ করুন
            <ArrowRight />
          </Button>
        </form>
      </div>
    </main>
  );
}
