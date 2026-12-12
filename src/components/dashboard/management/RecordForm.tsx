"use client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import SectionPreview from "../sections/SectionPreview";
import { saveRecord } from "@/server/admin-actions";
import { type Field, type Module, modules } from "@/lib/modules";
export default function RecordForm({
  k,
  id,
  fields,
}: {
  k: Module;
  id?: string;
  fields: Field[];
}) {
  const router = useRouter(),
    [error, set] = useState("");
  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<Record<string, unknown>>();
  return (
    <form
      className="rounded-[10px] border border-[#e1e2e6] bg-white shadow-[0_2px_4px_#15162204] mb-4 min-w-0 p-[18px] compact:p-[14px] max-w-[720px]"
      onSubmit={handleSubmit(async (_, event) => {
        const f = new FormData(event!.target as HTMLFormElement);
        const result = await saveRecord(k, id, f);
        if (result.error) {
          set(result.error);
          toast.error(result.error);
        } else {
          toast.success("সংরক্ষণ করা হয়েছে");
          router.push("/dashboard/" + k);
          router.refresh();
        }
      })}
    >
      <h2 className="text-[20px] font-semibold">{modules[k][0]} তথ্য</h2>
      {fields.map((f) => (
        <label
          key={f.name}
          className={
            f.type === "check"
              ? "my-2.5 flex items-center gap-2"
              : "my-[13px] grid gap-[5px] font-[550]"
          }
        >
          {f.type === "check" ? (
            <>
              <input
                className="font-normal accent-news-red"
                type="checkbox"
                {...register(f.name)}
                defaultChecked={!!f.value}
              />
              {f.label}
            </>
          ) : (
            <>
              <span>
                {f.label}
                {f.required && " *"}
              </span>
              {f.type === "area" ? (
                <Textarea
                  className="font-normal"
                  {...register(f.name)}
                  defaultValue={String(f.value || "")}
                  rows={6}
                  required={f.required}
                />
              ) : f.type === "multi" ? (
                <div className="grid max-h-[185px] grid-cols-[1fr_1fr] gap-x-2.5 gap-y-1 overflow-auto py-[7px] text-[13px]">
                  {f.options?.map((o) => (
                    <span key={o.value}>
                      <input
                        className="font-normal accent-news-red"
                        name={f.name}
                        type="checkbox"
                        value={o.value}
                        defaultChecked={
                          Array.isArray(f.value) && f.value.includes(o.value)
                        }
                      />{" "}
                      {o.label}
                    </span>
                  ))}
                </div>
              ) : f.type === "select" ? (
                <select
                  className="font-normal max-w-full rounded-[6px] border border-input bg-white px-2.5 py-1.5 text-[#272727]"
                  {...register(f.name)}
                  required={f.required}
                  defaultValue={String(f.value ?? f.options?.[0]?.value ?? "")}
                >
                  {f.options?.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              ) : (
                <Input
                  className="font-normal"
                  {...register(f.name)}
                  required={f.required}
                  type={f.type === "date" ? "datetime-local" : f.type || "text"}
                  defaultValue={String(f.value ?? "")}
                />
              )}
            </>
          )}
        </label>
      ))}
      {error && (
        <p className="text-news-red" role="alert">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        {k === "sections" && <SectionPreview />}
        <Button disabled={isSubmitting}>
          {isSubmitting ? "Saving…" : "Save Changes"}
        </Button>
        <Button variant="outline" asChild>
          <Link href={"/dashboard/" + k}>Cancel</Link>
        </Button>
      </div>
    </form>
  );
}
