"use client";
import { useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
export default function MediaUpload() {
  const [percent, set] = useState(0),
    [pending, busy] = useState(false);
  const router = useRouter();
  async function upload(f: FormData) {
    const files = f.getAll("files").filter((x) => x instanceof File);
    busy(true);
    try {
      for (const [i, file] of files.entries()) {
        const data = new FormData();
        data.set("file", file);
        await new Promise<void>((resolve, reject) => {
          const req = new XMLHttpRequest();
          req.open("POST", "/api/media");
          req.upload.onprogress = (e) => {
            if (e.lengthComputable)
              set(Math.floor((100 * (i + e.loaded / e.total)) / files.length));
          };
          req.onerror = () => reject(Error("সংযোগ ব্যর্থ"));
          req.onload = () =>
            req.status === 200
              ? resolve()
              : reject(Error(req.response?.error || "আপলোড ব্যর্থ"));
          req.responseType = "json";
          req.send(data);
        });
      }
      toast.success("মিডিয়া আপলোড হয়েছে");
      router.push("/dashboard/media");
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "আপলোড ব্যর্থ");
    } finally {
      busy(false);
    }
  }
  return (
    <>
      <h1 className="text-[clamp(25px,2.4vw,36px)] font-[650]">মিডিয়া আপলোড</h1>
      <form
        className="rounded-[10px] border border-[#e1e2e6] bg-white shadow-[0_2px_4px_#15162204] mb-4 min-w-0 p-[18px] compact:p-[14px] max-w-[720px]"
        action={upload}
      >
        <label className="my-[13px] grid gap-[5px] font-[550]">
          Choose Images or Videos (up to 25 MB per file)
          <Input
            className="font-normal"
            type="file"
            required
            name="files"
            multiple
            accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
          />
        </label>
        {pending && <Progress value={percent} />}
        <Button disabled={pending}>Upload</Button>
      </form>
    </>
  );
}
