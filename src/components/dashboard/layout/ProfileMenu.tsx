"use client";
import { useRef, useState, type FormEvent } from "react";
import { Settings, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogClose,
  DialogFooter,
} from "@/components/ui/dialog";
import LogoutDialog from "@/components/account/LogoutDialog";
import { updateProfile } from "@/server/reader-actions";
import { uploadMedia } from "../media/upload-media";

export default function ProfileMenu({
  name,
  portrait,
  canUpload,
}: {
  name: string;
  portrait: string;
  canUpload: boolean;
}) {
  const [modal, setModal] = useState<"settings" | "logout" | null>(null);
  const [busy, setBusy] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const router = useRouter();
  const initial = Array.from(
    new Intl.Segmenter("bn", { granularity: "grapheme" }).segment(name.trim()),
  )[0]?.segment;
  function restoreFocus(event: Event) {
    event.preventDefault();
    trigger.current?.focus();
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    setBusy(true);
    try {
      const file = form.get("file");
      form.delete("file");
      if (file instanceof File && file.size)
        form.set("portrait", await uploadMedia(file));
      const result = await updateProfile(form);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      setModal(null);
      toast.success("প্রোফাইল সংরক্ষণ হয়েছে।");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "সংরক্ষণ করা যায়নি।");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            ref={trigger}
            type="button"
            className="ms-1 cursor-pointer rounded-full"
            aria-label={name + " — Profile menu"}
          >
            <Avatar size="lg">
              <AvatarImage
                className="object-cover"
                src={portrait || undefined}
                alt=""
              />
              <AvatarFallback className="bg-[#f8e6eb] text-[18px] leading-[1.428571] font-[650] text-[#97132c]">
                {initial}
              </AvatarFallback>
            </Avatar>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          onCloseAutoFocus={(e) => {
            if (modal) e.preventDefault();
          }}
        >
          <DropdownMenuItem onSelect={() => setModal("settings")}>
            <Settings />
            Profile Settings
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setModal("logout")}>
            <LogOut />
            Log Out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Dialog
        open={modal === "settings"}
        onOpenChange={(open) => {
          if (!open && !busy) setModal(null);
        }}
      >
        <DialogContent onCloseAutoFocus={restoreFocus}>
          <DialogTitle>Profile Settings</DialogTitle>
          <DialogDescription>
            নিউজরুমে প্রদর্শিত নাম ও ছবি পরিবর্তন করুন।
          </DialogDescription>
          <form onSubmit={save} className="grid gap-4">
            <label className="my-[13px] grid gap-[5px] font-[550]">
              নাম
              <Input
                className="font-normal"
                required
                name="name"
                maxLength={100}
                defaultValue={name}
              />
            </label>
            <label className="my-[13px] grid gap-[5px] font-[550]">
              ছবির লিংক
              <Input
                className="font-normal"
                name="portrait"
                maxLength={2000}
                defaultValue={portrait}
              />
            </label>
            {canUpload && (
              <label className="my-[13px] grid gap-[5px] font-[550]">
                Upload a Photo
                <Input
                  className="font-normal"
                  type="file"
                  name="file"
                  accept="image/jpeg,image/png,image/webp"
                />
              </label>
            )}
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" disabled={busy} variant="outline">
                  Cancel
                </Button>
              </DialogClose>
              <Button disabled={busy}>
                {busy ? "Saving…" : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <LogoutDialog
        open={modal === "logout"}
        onOpenChange={(open) => {
          if (!open) setModal(null);
        }}
        onClose={restoreFocus}
      />
    </>
  );
}
