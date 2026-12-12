import WebsiteShell from "@/components/layouts/WebsiteShell";
import FrontPage from "@/components/home/FrontPage";
export const dynamic = "force-dynamic";
export default function Home() {
  return (
    <WebsiteShell>
      <FrontPage />
    </WebsiteShell>
  );
}
