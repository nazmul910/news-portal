"use client";
import { useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { changeArticleStatus } from "@/server/status";
import { englishStatuses } from "@/lib/dashboard-labels";
import { bn, labels } from "@/lib/format";
export default function BulkArticles({
  ids,
  publish,
  onDone,
}: {
  ids: string[];
  publish: boolean;
  onDone: () => void;
}) {
  const [status, set] = useState("ARCHIVED"),
    [pending, busy] = useState(false);
  const router = useRouter();
  if (!ids.length || !publish) return null;
  return (
    <div className="flex items-center gap-[7px] compact:text-[11px]">
      <select
        className="max-w-full rounded-[6px] border border-input bg-white px-2.5 py-1.5 text-[#272727]"
        value={status}
        onChange={(e) => set(e.target.value)}
        aria-label="Status for selected articles"
      >
        {["ARCHIVED", "TRASHED", "DRAFT"].map((s) => (
          <option key={s} value={s}>
            {englishStatuses[s]}
          </option>
        ))}
      </select>
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button size="sm" variant="outline">
            Change Status
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogTitle>
            {bn(ids.length)}টি সংবাদের অবস্থা বদলাবেন?
          </AlertDialogTitle>
          <AlertDialogDescription>
            নতুন অবস্থা · {labels[status]}
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={pending}
              onClick={async () => {
                busy(true);
                try {
                  const r = await changeArticleStatus(ids, status);
                  if (r.error) toast.error(r.error);
                  else {
                    onDone();
                    toast.success("পরিবর্তিত হয়েছে");
                    router.refresh();
                  }
                } finally {
                  busy(false);
                }
              }}
            >
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
