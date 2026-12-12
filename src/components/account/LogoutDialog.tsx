"use client";
import { useEnglishControls } from "@/components/common/ControlLanguage";
import type { ReactNode } from "react";
import { logout } from "@/server/auth-actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";

export default function LogoutDialog({
  children,
  open,
  onOpenChange,
  onClose,
}: {
  children?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onClose?: (event: Event) => void;
}) {
  const english = useEnglishControls();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {children && <DialogTrigger asChild>{children}</DialogTrigger>}
      <DialogContent onCloseAutoFocus={onClose}>
        <DialogTitle>লগ আউট করবেন?</DialogTitle>
        <DialogDescription>
          এই ব্রাউজারে আপনার বর্তমান সেশন শেষ হবে।
        </DialogDescription>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">{english ? "Cancel" : "ফিরে যান"}</Button>
          </DialogClose>
          <form action={logout}>
            <Button type="submit">{english ? "Log Out" : "লগ আউট করুন"}</Button>
          </form>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
