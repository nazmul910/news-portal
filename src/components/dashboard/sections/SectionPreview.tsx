"use client";
import { useState } from "react";
import { Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import SectionPresentation from "@/components/home/SectionPresentation";
import { previewSection } from "@/server/preview-section";
import { toast } from "sonner";
export default function SectionPreview() {
  const [preview, set] = useState<Awaited<
      ReturnType<typeof previewSection>
    > | null>(null),
    [busy, loading] = useState(false);
  return (
    <>
      <Button
        type="button"
        variant="outline"
        disabled={busy}
        onClick={async (e) => {
          const form = e.currentTarget.form;
          if (!form) return;
          loading(true);
          try {
            set(await previewSection(new FormData(form)));
          } catch {
            toast.error("প্রিভিউ খোলা যায়নি।");
          } finally {
            loading(false);
          }
        }}
      >
        <Eye />
        Preview
      </Button>
      <Dialog
        open={!!preview}
        onOpenChange={(v) => {
          if (!v) set(null);
        }}
      >
        <DialogContent className="sm:max-w-5xl max-h-[85vh] grid-cols-[minmax(0,1fr)] overflow-auto">
          <DialogTitle>প্রচ্ছদ প্রিভিউ</DialogTitle>
          <DialogDescription>
            বর্তমান নির্বাচন ও প্রকাশিত সংবাদ দিয়ে তৈরি।
          </DialogDescription>
          {preview && (
            <div
              className="min-w-0"
              onClickCapture={(event) => {
                if (
                  event.target instanceof Element &&
                  event.target.closest("a")
                ) {
                  event.preventDefault();
                  event.stopPropagation();
                }
              }}
            >
              <SectionPresentation
                {...preview}
                extra={
                  preview.block.layout === "advertisement" ? (
                    <p>বিজ্ঞাপনের স্থান</p>
                  ) : preview.block.layout === "newsletter" ? (
                    <p>নিউজলেটার সাবস্ক্রিপশন</p>
                  ) : undefined
                }
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
