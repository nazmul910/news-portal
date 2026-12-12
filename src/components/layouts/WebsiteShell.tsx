import { PublicationTimeProvider } from "@/components/common/PublicationTime";
import Navbar from "./Navbar";
import Footer from "./Footer";
import AdSlot from "./AdSlot";
export default function WebsiteShell({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PublicationTimeProvider now={new Date().getTime()}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "NewsMediaOrganization",
            name: "DEMO NEWS",
            url: process.env.APP_URL || "http://localhost:3000",
          }).replace(/</g, "\\u003c"),
        }}
      />
      <Navbar />
      <div className="hidden min-[1680px]:fixed min-[1680px]:top-[190px] min-[1680px]:block min-[1680px]:w-[155px] min-[1680px]:left-[calc(50%-825px)] min-[1680px]:[&_img]:max-h-[600px]">
        <AdSlot placement="left" />
      </div>
      <div className="hidden min-[1680px]:fixed min-[1680px]:top-[190px] min-[1680px]:block min-[1680px]:w-[155px] min-[1680px]:right-[calc(50%-825px)] min-[1680px]:[&_img]:max-h-[600px]">
        <AdSlot placement="right" />
      </div>
      <div className="hidden compact:block">
        <AdSlot placement="mobile" />
      </div>
      <AdSlot placement="header" />
      {children}
      <AdSlot placement="footer" />
      <Footer />
    </PublicationTimeProvider>
  );
}
