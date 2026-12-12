import Link from "next/link";
import { House } from "lucide-react";
import Brand from "@/components/common/Brand";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="min-h-svh border-t-4 border-news-red bg-news-soft px-5 text-news-ink">
      <div className="mx-auto max-w-4xl">
        <div className="flex justify-center border-b-4 border-double border-news-ink py-6">
          <Brand compact />
        </div>
        <div className="my-[clamp(3rem,12vh,8rem)] grid items-center gap-6 border-b border-news-line pb-12 text-center sm:grid-cols-[auto_1fr] sm:gap-10 sm:text-left">
          <p className="text-[clamp(5rem,12vw,9rem)] leading-none font-bold text-news-red sm:border-r sm:border-news-line sm:pr-10">
            ৪০৪
          </p>
          <div>
            <h1 className="font-news-serif text-[clamp(1.875rem,4vw,3rem)] font-bold">
              পাতাটি পাওয়া যায়নি
            </h1>
            <p className="mt-2 text-news-muted">
              ঠিকানাটি দেখে আবার চেষ্টা করুন, অথবা প্রচ্ছদ থেকে আজকের সংবাদ পড়ুন।
            </p>
            <Button asChild size="lg" className="mt-6 min-h-11 text-base hover:text-white">
              <Link href="/">
                <House aria-hidden="true" />
                Home
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}
