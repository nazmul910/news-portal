"use client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { mergeTags } from "@/server/extra-actions";
export default function TagMerge({
  id,
  options,
}: {
  id: string;
  options: { id: string; name: string }[];
}) {
  const router = useRouter();
  return (
    <details className="mt-[14px] border-t border-news-line">
      <summary className="py-2.5 font-semibold">Merge with Another Tag</summary>
      <form
        action={async (f) => {
          const r = await mergeTags(id, String(f.get("target")));
          if (r.error) toast.error(r.error);
          else {
            toast.success("ট্যাগ একত্রিত হয়েছে");
            router.push("/dashboard/tags");
            router.refresh();
          }
        }}
      >
        <p className="my-2.5">
          সংবাদগুলো নির্বাচিত ট্যাগে যাবে এবং বর্তমান ট্যাগটি মুছে যাবে।
        </p>
        <select
          className="max-w-full rounded-[6px] border border-input bg-white px-2.5 py-1.5 text-[#272727]"
          name="target"
          required
          defaultValue=""
        >
          <option value="">লক্ষ্য ট্যাগ বাছুন</option>
          {options
            .filter((t) => t.id !== id)
            .map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
        </select>
        <Button variant="destructive">Confirm Merge</Button>
      </form>
    </details>
  );
}
