"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import { CheckCircle2, MessageSquare, PencilLine, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  clearCommentEmail,
  sendCommentCode,
  submitComment,
  verifyCommentCode,
} from "@/server/comment-actions";

export default function CommentForm({
  articleId,
  initialEmail,
}: {
  articleId: string;
  initialEmail: string | null;
}) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<"write" | "email" | "code">("write");
  const [verified, setVerified] = useState(initialEmail);
  const [email, setEmail] = useState(initialEmail || "");
  const [challenge, setChallenge] = useState("");
  const [code, setCode] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [pending, startTransition] = useTransition();
  const codeInput = useRef<HTMLInputElement>(null);

  function run(action: () => Promise<void>) {
    setError("");
    startTransition(async () => {
      try {
        await action();
      } catch {
        setError("সংযোগে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
      }
    });
  }

  async function sendCode() {
    const result = await sendCommentCode(articleId, email);
    if (!result.token) {
      setError(result.error);
      return;
    }
    setEmail(result.email);
    setChallenge(result.token);
    setCode("");
    setStep("code");
    codeInput.current?.focus();
  }

  async function post(address: string) {
    const result = await submitComment(articleId, address, body);
    if (result.error) {
      if (result.verify) {
        setVerified(null);
        setStep("email");
      }
      setError(result.error);
      return;
    }
    setBody("");
    setSent(true);
    setOpen(false);
    setStep("write");
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    run(async () => {
      if (step === "email") return sendCode();
      if (step === "code") {
        const result = await verifyCommentCode(challenge, code);
        if (!("email" in result)) {
          setError(result.error);
          return;
        }
        setVerified(result.email);
        setChallenge("");
        setCode("");
        setStep("write");
        await post(result.email);
        return;
      }
      if (body.trim().length < 5) {
        setError("অন্তত ৫ অক্ষরের মন্তব্য লিখুন।");
        return;
      }
      if (verified) await post(verified);
      else setStep(challenge ? "code" : "email");
    });
  }

  function editEmail() {
    run(async () => {
      if (verified) await clearCommentEmail();
      setVerified(null);
      setChallenge("");
      setCode("");
      // A reader changing identity can finish editing before sending.
      if (step !== "write") setStep("email");
    });
  }

  return (
    <div className="my-4">
      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (pending) return;
          setOpen(next);
          setError("");
          if (next) {
            setStep("write");
            setSent(false);
          }
        }}
      >
        <DialogTrigger asChild>
          <Button>
            <MessageSquare />
            মন্তব্য করুন
          </Button>
        </DialogTrigger>
        <DialogContent
          showCloseButton={!pending}
          className="max-h-[90dvh] overflow-y-auto sm:max-w-md"
        >
          <DialogHeader className="pr-7 text-left">
            <DialogTitle className="font-news-serif text-2xl">
              {step === "write"
                ? "আপনার মন্তব্য"
                : step === "email"
                  ? "আপনার ইমেইল দিন"
                  : "যাচাই কোড দিন"}
            </DialogTitle>
            <DialogDescription>
              {step === "write" ? (
                "অনুমোদনের পর আপনার ইমেইলসহ মন্তব্য প্রকাশিত হবে।"
              ) : step === "email" ? (
                "মন্তব্য পাঠাতে আপনার ইমেইলে একটি যাচাই কোড পাঠাব।"
              ) : (
                <>
                  ৬ সংখ্যার কোড পাঠানো হয়েছে{" "}
                  <bdi className="break-all">{email}</bdi> ঠিকানায়। কোডটি ১০
                  মিনিট কার্যকর।
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} aria-busy={pending}>
            <fieldset disabled={pending} className="grid min-w-0 gap-4">
              {step === "write" && (
                <>
                  <label className="grid gap-1.5 font-medium">
                    মন্তব্য
                    <Textarea
                      autoFocus
                      required
                      minLength={5}
                      maxLength={12000}
                      rows={4}
                      className="min-h-28"
                      placeholder="সংবাদটি নিয়ে আপনার মতামত লিখুন…"
                      value={body}
                      onChange={(e) => setBody(e.target.value)}
                    />
                  </label>
                  {verified && (
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <CheckCircle2
                        className="size-4 text-emerald-700"
                        aria-label="যাচাইকৃত"
                      />
                      <bdi className="break-all">{verified}</bdi>
                      <Button
                        type="button"
                        size="sm"
                        variant="link"
                        onClick={editEmail}
                      >
                        ইমেইল বদলান
                      </Button>
                    </div>
                  )}
                </>
              )}
              {step === "email" && (
                <label className="grid gap-1.5 font-medium">
                  ইমেইল ঠিকানা
                  <Input
                    autoFocus
                    autoComplete="email"
                    dir="ltr"
                    type="email"
                    required
                    maxLength={254}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                </label>
              )}
              {step === "code" && (
                <div className="grid gap-2">
                  <label className="grid gap-1.5 font-medium">
                    ৬ সংখ্যার কোড
                    <Input
                      ref={codeInput}
                      autoFocus
                      className="max-w-52 font-mono text-lg tracking-[0.4em]"
                      dir="ltr"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      pattern="[0-9]{6}"
                      required
                      maxLength={6}
                      value={code}
                      onChange={(e) =>
                        setCode(
                          e.target.value.replace(/[০-৯]/g, (digit) =>
                            String("০১২৩৪৫৬৭৮৯".indexOf(digit)),
                          ),
                        )
                      }
                    />
                  </label>
                  <div className="flex flex-wrap gap-3">
                    <Button
                      type="button"
                      size="sm"
                      variant="link"
                      className="px-0"
                      onClick={() => run(sendCode)}
                    >
                      আবার কোড পাঠান
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="link"
                      className="px-0"
                      onClick={editEmail}
                    >
                      ইমেইল বদলান
                    </Button>
                  </div>
                </div>
              )}
              {error && (
                <p role="alert" className="text-sm text-news-red">
                  {error}
                </p>
              )}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Button type="submit" disabled={pending}>
                  <Send />
                  {pending
                    ? "একটু অপেক্ষা করুন…"
                    : step === "write"
                      ? "মন্তব্য পাঠান"
                      : step === "email"
                        ? "কোড পাঠান"
                        : "যাচাই করে মন্তব্য পাঠান"}
                </Button>
                {step !== "write" && (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      setStep("write");
                      setError("");
                    }}
                  >
                    <PencilLine /> লেখায় ফিরুন
                  </Button>
                )}
              </div>
            </fieldset>
          </form>
        </DialogContent>
      </Dialog>
      {sent && (
        <p role="status" className="mt-3 text-sm text-emerald-800">
          মন্তব্য পাঠানো হয়েছে। অনুমোদনের পর এখানে দেখা যাবে।
        </p>
      )}
    </div>
  );
}
