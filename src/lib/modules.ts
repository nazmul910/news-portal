export const modules = {
  locations: ["আঞ্চলিক এলাকা", "layout"],
  epaper: ["ই-পেপার", "layout"],
  assignments: ["প্রতিবেদকের দায়িত্ব", "article.manage"],
  articles: ["সংবাদ", "article.write"],
  categories: ["বিভাগ", "taxonomy"],
  tags: ["ট্যাগ", "taxonomy"],
  media: ["মিডিয়া লাইব্রেরি", "media"],
  sections: ["প্রচ্ছদ বিন্যাস", "layout"],
  menus: ["নেভিগেশন", "layout"],
  pages: ["স্থায়ী পাতা", "layout"],
  ads: ["বিজ্ঞাপন", "ads"],
  users: ["ব্যবহারকারী", "users"],
  roles: ["ভূমিকা", "users"],
  inbox: ["পাঠকের বার্তা", "moderate"],
  commenters: ["মন্তব্যকারীর ইমেইল", "moderate"],
  subscribers: ["সাবস্ক্রাইবার", "moderate"],
  settings: ["সেটিংস", "layout"],
  audit: ["কার্যক্রম", "audit"],
} as const;
export type Module = keyof typeof modules;
export function isModule(s: string): s is Module {
  return Object.hasOwn(modules, s);
}
export const blockModules = [
  "sections",
  "menus",
  "pages",
  "ads",
  "settings",
  "locations",
  "epaper",
  "assignments",
];
export const permissions = [
  "dashboard",
  "analytics",
  "article.write",
  "article.manage",
  "article.publish",
  "taxonomy",
  "media",
  "layout",
  "ads",
  "moderate",
  "users",
  "audit",
];
export type Row = {
  id: string;
  title: string;
  slug?: string;
  detail: string;
  status?: string;
  date?: string;
  publishedAt?: string;
  count?: number;
  image?: string;
  category?: string;
  link?: string;
};
export type Field = {
  name: string;
  label: string;
  type?:
    | "text"
    | "area"
    | "check"
    | "select"
    | "number"
    | "date"
    | "password"
    | "multi";
  required?: boolean;
  options?: { value: string; label: string }[];
  value?: string | boolean | string[];
};
