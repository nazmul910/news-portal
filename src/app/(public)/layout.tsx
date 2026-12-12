import WebsiteShell from "@/components/layouts/WebsiteShell";
export const dynamic = "force-dynamic";
export default function Layout({ children }: { children: React.ReactNode }) {
  return <WebsiteShell>{children}</WebsiteShell>;
}
