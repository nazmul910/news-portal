"use client";
import { articleReadingClasses } from "@/components/article/prose-classes";
import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import LiveEditor from "./LiveEditor";
import RichEditor from "./RichEditor";
import { saveArticle } from "@/server/article-actions";
import { type Branch } from "@/lib/tree";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { Article, ArticleMedia } from "./editor-types";
import PublishingPanel from "./PublishingPanel";
import MediaSettings from "./MediaSettings";
export default function ArticleEditor({
  article: a,
  cats,
  tags: initialTags,
  media,
  publish,
  manageTags,
  upload,
  places,
  authors,
}: {
  authors: { id: string; name: string }[];
  manageTags: boolean;
  upload: boolean;
  places: { title: string }[];
  article: Article | null;
  cats: Branch[];
  tags: { id: string; name: string }[];
  media: ArticleMedia[];
  publish: boolean;
}) {
  const [savedId, setSavedId] = useState(a?.id || ""),
    [headline, setHeadline] = useState(a?.title || ""),
    [initialBody, setInitialBody] = useState(a?.body || "");
  const form = useRef<HTMLFormElement>(null),
    router = useRouter(),
    identity = useRef({ id: a?.id || "", version: a?.version || "" }),
    promoted = useRef(Boolean(a?.id)),
    working = useRef(false),
    timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined),
    editCount = useRef(0);
  const [body, setBody] = useState(a?.body || ""),
    bodyRef = useRef(a?.body || ""),
    documentRef = useRef(""),
    [editorKey, resetEditor] = useState(0),
    [dirty, setDirty] = useState(false),
    [pending, busy] = useState(false),
    [status, setStatus] = useState(a?.status || "DRAFT"),
    [error, setError] = useState(""),
    [preview, setPreview] = useState(false);
  const save = useCallback(
    async (auto = false) => {
      const el = form.current;
      if (el?.querySelector('[aria-busy="true"]')) {
        if (!auto) toast.info("ভিডিও আপলোড শেষ হলে সংরক্ষণ করুন।");
        return;
      }
      if (
        !el ||
        working.current ||
        !(auto ? el.checkValidity() : el.reportValidity())
      )
        return;
      const f = new FormData(el);
      if (
        auto &&
        (f.get("status") !== "DRAFT" ||
          !String(f.get("title") || "").trim() ||
          !f.get("categoryId"))
      )
        return;
      working.current = true;
      busy(true);
      const edits = editCount.current;
      f.set("id", identity.current.id);
      f.set("version", identity.current.version);
      f.set("body", bodyRef.current);
      f.set("document", documentRef.current);
      try {
        const r = await saveArticle(f);
        if (r.error || !r.id || !r.version) {
          setError(r.error);
          if (!auto) toast.error(r.error);
          return;
        }

        identity.current = { id: r.id, version: r.version };
        setSavedId(r.id);
        const hasNewEdits = editCount.current !== edits;
        setDirty(hasNewEdits);
        setError("");
        if (!auto) {
          if (hasNewEdits) {
            toast.info("সর্বশেষ পরিবর্তনগুলো রাখতে আবার Save করুন।");
          } else {
            toast.success("সংবাদ সংরক্ষণ করা হয়েছে");
            router.replace("/dashboard/articles");
          }
        } else if (!promoted.current && !hasNewEdits) {
          promoted.current = true;
          router.replace("/dashboard/articles/" + r.id + "/edit", {
            scroll: false,
          });
        }
      } catch {
        setError("সংযোগ ব্যর্থ। আবার সংরক্ষণ করুন।");
      } finally {
        working.current = false;
        busy(false);
      }
    },
    [router],
  );
  function changed() {
    editCount.current++;
    setDirty(true);
    clearTimeout(timer.current);
    if (status === "DRAFT")
      timer.current = setTimeout(() => void save(true), 3500);
  }
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!dirty) return;
    const guard = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", guard);
    return () => window.removeEventListener("beforeunload", guard);
  }, [dirty]);
  return (
    <form
      ref={form}
      onChange={changed}
      onSubmit={(e) => {
        e.preventDefault();
        clearTimeout(timer.current);
        void save();
      }}
    >
      <div className="mb-5 flex items-center justify-between gap-3 compact:flex-wrap">
        <div>
          <h1 className="text-[clamp(25px,2.4vw,36px)] font-[650]">
            {a ? "সংবাদ সম্পাদনা" : "সংবাদ তৈরি"}
          </h1>
          <small>
            {pending
              ? "সংরক্ষণ হচ্ছে…"
              : dirty
                ? "পরিবর্তন সংরক্ষিত হয়নি"
                : savedId
                  ? "সংরক্ষিত"
                  : "নতুন খসড়া"}
          </small>
        </div>
        <div className="flex gap-2">
          <Dialog open={preview} onOpenChange={setPreview}>
            <DialogTrigger asChild>
              <Button type="button" variant="outline">
                Preview
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[85vh] overflow-y-auto">
              <DialogTitle>{headline || "সংবাদ প্রিভিউ"}</DialogTitle>
              <div
                className={articleReadingClasses}
                dangerouslySetInnerHTML={{ __html: body }}
              />
            </DialogContent>
          </Dialog>
          <Button disabled={pending}>Save</Button>
        </div>
      </div>
      {error && (
        <p role="alert" className="text-news-red">
          {error}
        </p>
      )}
      <div className="grid grid-cols-[minmax(0,2fr)_minmax(245px,1fr)] gap-4 compact:grid-cols-[1fr]">
        <section className="rounded-[10px] border border-[#e1e2e6] bg-white shadow-[0_2px_4px_#15162204] mb-4 min-w-0 p-[18px] compact:p-[14px]">
          <label className="my-[13px] grid gap-[5px] font-[550]">
            শিরোনাম
            <Input
              className="font-normal"
              name="title"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              required
              maxLength={300}
            />
          </label>
          <label className="my-[13px] grid gap-[5px] font-[550]">
            উপশিরোনাম
            <Input
              className="font-normal"
              name="subtitle"
              defaultValue={a?.subtitle}
            />
          </label>
          <label className="my-[13px] grid gap-[5px] font-[550]">
            সারসংক্ষেপ
            <Textarea
              className="font-normal"
              name="summary"
              defaultValue={a?.summary}
              rows={3}
            />
          </label>
          <p className="my-[13px] grid gap-[5px] font-[550]">মূল প্রতিবেদন</p>
          <RichEditor
            onDocument={(doc) => {
              documentRef.current = doc;
            }}
            key={editorKey}
            initial={initialBody}
            onChange={(v, doc) => {
              documentRef.current = doc;
              bodyRef.current = v;
              setBody(v);
              changed();
            }}
          />
          <label className="my-[13px] grid gap-[5px] font-[550]">
            সম্পাদনা নোট
            <Textarea className="font-normal" name="note" />
          </label>
          {publish && a?.type === "লাইভ" && (
            <LiveEditor id={a.id} initial={a.liveUpdates} />
          )}{" "}
          {a?.revisions.length ? (
            <details className="mt-[14px] border-t border-news-line">
              <summary className="py-2.5 font-semibold">
                Revision History ({a.revisions.length})
              </summary>
              {a.revisions.map((r) => (
                <div
                  className="flex items-center justify-between gap-2.5 border-t border-[#eee] py-[9px] tabular-nums"
                  key={r.id}
                >
                  {r.editor} · {r.date} {r.note}
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      const el = form.current!;
                      setHeadline(r.title);
                      setInitialBody(r.body);
                      (
                        el.elements.namedItem("summary") as HTMLTextAreaElement
                      ).value = r.summary;
                      bodyRef.current = r.body;
                      setBody(r.body);
                      resetEditor((k) => k + 1);
                      changed();
                    }}
                  >
                    Restore
                  </Button>
                </div>
              ))}
            </details>
          ) : null}
        </section>
        <aside>
          <PublishingPanel
            article={a}
            cats={cats}
            tags={initialTags}
            publish={publish}
            status={status}
            setStatus={setStatus}
            manageTags={manageTags}
            changed={changed}
          />
          <MediaSettings
            authors={authors}
            article={a}
            media={media}
            places={places}
            upload={upload}
            changed={changed}
          />
        </aside>
      </div>
    </form>
  );
}
