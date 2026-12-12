"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
const searchDelay = 400;
type SearchResult = { slug: string; title: string };
type SearchResponse = {
  query: string;
  results: SearchResult[];
  failed?: boolean;
};

export default function SearchBox() {
  const [open, setOpen] = useState(false),
    [q, setQ] = useState(""),
    [response, setResponse] = useState<SearchResponse | null>(null),
    [composing, setComposing] = useState(false),
    [recent, setRecent] = useState<string[]>([]);
  const query = q.trim();
  const current = response?.query === query ? response : null;
  useEffect(() => {
    if (!open || composing || query.length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const r = await fetch("/api/search?q=" + encodeURIComponent(query), {
          signal: controller.signal,
        });
        if (!r.ok) throw new Error("Search failed");
        const results: SearchResult[] = await r.json();
        if (!controller.signal.aborted) setResponse({ query, results });
      } catch {
        if (!controller.signal.aborted)
          setResponse({ query, results: [], failed: true });
      }
    }, searchDelay);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, open, composing]);

  function remember() {
    if (!q.trim()) return;
    const next = [q.trim(), ...recent.filter((t) => t !== q.trim())].slice(
      0,
      5,
    );
    localStorage.setItem("demu-search", JSON.stringify(next));
    setRecent(next);
  }
  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (!v) {
          setComposing(false);
          setResponse(null);
        }
        if (v) {
          try {
            setRecent(JSON.parse(localStorage.getItem("demu-search") || "[]"));
          } catch {
            setRecent([]);
          }
        }
      }}
    >
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="compact:absolute compact:left-3"
          aria-label="সংবাদ খুঁজুন"
        >
          <Search />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>সংবাদ খুঁজুন</DialogTitle>
        <DialogDescription>
          শিরোনাম, বিষয় বা প্রতিবেদকের নাম লিখুন।
        </DialogDescription>
        <form action="/search" onSubmit={remember} className="flex gap-2">
          <Input
            name="q"
            value={q}
            onChange={(event) => setQ(event.target.value)}
            onCompositionStart={() => setComposing(true)}
            onCompositionEnd={(event) => {
              setQ(event.currentTarget.value);
              setComposing(false);
            }}
            autoFocus
            placeholder="কী খুঁজছেন?"
          />
          <Button>খুঁজুন</Button>
        </form>
        {query.length > 1 && !composing ? (
          <div aria-live="polite">
            {!current
              ? "খোঁজা হচ্ছে…"
              : current.failed
                ? "অনুসন্ধান করা যায়নি। আবার চেষ্টা করুন।"
                : current.results.length
                  ? current.results.map((x) => (
                      <Link
                        className="flex items-center justify-between gap-2.5 border-t border-[#eee] py-[9px] tabular-nums"
                        onClick={() => {
                          remember();
                          setOpen(false);
                        }}
                        key={x.slug}
                        href={"/news/" + x.slug}
                      >
                        {x.title}
                      </Link>
                    ))
                  : "কোনো সংবাদ পাওয়া যায়নি।"}
            <Link
              className="flex items-center justify-between gap-2.5 border-t border-[#eee] py-[9px] tabular-nums"
              onClick={() => {
                remember();
                setOpen(false);
              }}
              prefetch={false}
              href={"/search?q=" + encodeURIComponent(query)}
            >
              সব ফলাফল →
            </Link>
          </div>
        ) : (
          recent.length > 0 && (
            <div className="my-3 flex flex-wrap items-center gap-2">
              {recent.map((r) => (
                <button key={r} onClick={() => setQ(r)}>
                  {r}
                </button>
              ))}
            </div>
          )
        )}
      </DialogContent>
    </Dialog>
  );
}
