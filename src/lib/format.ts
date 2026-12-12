export const bn = (value: number) =>
  new Intl.NumberFormat("bn-BD").format(value);
export const dateBN = (value: Date | string, full = false) =>
  new Intl.DateTimeFormat("bn-BD", {
    timeZone: "Asia/Dhaka",
    year: full ? "numeric" : undefined,
    month: "long",
    day: "numeric",
    weekday: full ? "long" : undefined,
  }).format(new Date(value));
export const labels: Record<string, string> = {
  DRAFT: "খসড়া",
  IN_REVIEW: "পর্যালোচনায়",
  CHANGES_REQUESTED: "সংশোধন প্রয়োজন",
  APPROVED: "অনুমোদিত",
  SCHEDULED: "নির্ধারিত",
  PUBLISHED: "প্রকাশিত",
  ARCHIVED: "আর্কাইভ",
  TRASHED: "ট্র্যাশ",
};
export const types = [
  "সংবাদ",
  "ফিচার",
  "মতামত",
  "সম্পাদকীয়",
  "বিশেষ প্রতিবেদন",
  "ফ্যাক্ট চেক",
  "ভিডিও",
  "ছবি",
  "লাইভ",
];
export const pageSize = 12;
export function pageNumber(input?: string) {
  return Math.min(100000, Math.max(1, Math.floor(Number(input) || 1)));
}
export type Params = Record<string, string | undefined>;
export function normalizeParams(
  input: Record<string, string | string[] | undefined>,
): Params {
  return Object.fromEntries(
    Object.entries(input).map(([key, value]) => [
      key,
      Array.isArray(value) ? value[0] : value,
    ]),
  );
}
export const sluggify = (s: string) =>
  s
    .normalize("NFC")
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
export function videoEmbed(value: string) {
  try {
    const u = new URL(value);
    const id =
      u.hostname === "youtu.be"
        ? u.pathname.slice(1)
        : [
              "youtube.com",
              "www.youtube.com",
              "m.youtube.com",
              "www.youtube-nocookie.com",
            ].includes(u.hostname)
          ? u.searchParams.get("v") ||
            u.pathname.match(/^\/(?:embed|shorts)\/([^/]+)$/)?.[1]
          : null;
    return id && /^[\w-]{11}$/.test(id)
      ? "https://www.youtube-nocookie.com/embed/" + id
      : null;
  } catch {
    return null;
  }
}
export function safeLink(s: string, local = true) {
  if (local && /^\/(?!\/)/.test(s) && !s.includes("\\")) return true;
  try {
    return new URL(s).protocol === "https:";
  } catch {
    return false;
  }
}

export function newsroomVideo(url: string) {
  return (
    url.startsWith("https://res.cloudinary.com/") ||
    /^\/media\/videos\/[a-z0-9-]+\.(?:mp4|webm)$/.test(url)
  );
}
