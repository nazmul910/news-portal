"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { EllipsisVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { deleteRecord } from "@/server/admin-actions";
import { type Module, type Row } from "@/lib/modules";
import { toast } from "sonner";
export default function RecordActions({ row, k }: { row: Row; k: Module }) {
  const [open, set] = useState(false),
    [pending, busy] = useState(false);
  const router = useRouter();
  if (k === "audit" || k === "commenters") return null;
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            size="icon"
            variant="ghost"
            aria-label={"Actions for " + row.title}
          >
            <EllipsisVertical />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {k !== "subscribers" && (
            <DropdownMenuItem asChild>
              <Link href={"/dashboard/" + k + "/" + row.id + "/edit"}>
                Edit
              </Link>
            </DropdownMenuItem>
          )}
          {row.link && (
            <DropdownMenuItem asChild>
              <Link href={row.link}>Open</Link>
            </DropdownMenuItem>
          )}
          <DropdownMenuItem
            onSelect={async () => {
              try {
                await navigator.clipboard.writeText(
                  row.link ? new URL(row.link, location.origin).href : row.id,
                );
                toast.success("কপি হয়েছে");
              } catch {
                toast.error("কপি করা যায়নি");
              }
            }}
          >
            Copy
          </DropdownMenuItem>
          <DropdownMenuItem variant="destructive" onSelect={() => set(true)}>
            {k === "articles" ? "Move to Trash" : "Remove"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <AlertDialog open={open} onOpenChange={set}>
        <AlertDialogContent>
          <AlertDialogTitle>রেকর্ডটি সরাবেন?</AlertDialogTitle>
          <AlertDialogDescription>{row.title}</AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={pending}
              onClick={async (e) => {
                e.preventDefault();
                busy(true);
                try {
                  const res = await deleteRecord(k, row.id);
                  if (res.error) toast.error(res.error);
                  else {
                    toast.success("সরানো হয়েছে");
                    set(false);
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
    </>
  );
}
