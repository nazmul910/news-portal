import type { Metadata } from "next";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import "@fontsource/hind-siliguri/bengali-400.css";
import "@fontsource/hind-siliguri/bengali-600.css";
import "@fontsource/noto-serif-bengali/bengali-700.css";
import "@fontsource/inter/latin-500.css";
import "./globals.css";
export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL || "http://localhost:3000"),
  title: { default: "DEMO NEWS | বাংলা সংবাদ", template: "%s | DEMO NEWS" },
  description: "বাংলাদেশ ও বিশ্বের সংবাদ, প্রতিবেদন ও বিশ্লেষণ।",
  icons: { icon: "/demu.svg" },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="bn" className="scheme-light" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try {
        const size = Number(localStorage.getItem("demu-text"));
        if (size >= 16 && size <= 32) document.documentElement.style.setProperty("--reading-size", size + "px");
      } catch {}`,
          }}
        />
      </head>
      <body
        id="top"
        className={[
          "m-0 bg-white font-news-sans text-[17px] leading-[1.6] text-news-ink",
          "[:where(&_*)]:border-news-line [:where(&_svg)]:shrink-0 [:where(&_a:hover)]:text-news-red [:where(&_h1,&_h2,&_h3)]:leading-[1.45]",
          "[&_:is(button,a[href],select,summary,[role=button],[role^=menuitem],[role=tab],input[type=checkbox],input[type=radio],input[type=submit],input[type=button],input[type=reset])]:cursor-pointer [&_input::file-selector-button]:cursor-pointer",
          "[&_:is(button,input,select):disabled]:cursor-not-allowed! [&_[aria-disabled=true]]:cursor-not-allowed! [&_[data-disabled][role^=menuitem]]:cursor-not-allowed!",
          "[:where(&)_:is(button,a,summary):focus-visible]:outline-2 [:where(&)_:is(button,a,summary):focus-visible]:outline-news-red [:where(&)_:is(button,a,summary):focus-visible]:outline-offset-[3px]",
          "motion-reduce:**:scroll-auto! motion-reduce:**:duration-[0.01ms]! motion-reduce:**:[animation-duration:0.01ms]! motion-reduce:[&_*::before]:duration-[0.01ms]! motion-reduce:[&_*::after]:duration-[0.01ms]! motion-reduce:[&_*::before]:[animation-duration:0.01ms]! motion-reduce:[&_*::after]:[animation-duration:0.01ms]!",
        ].join(" ")}
      >
        <TooltipProvider>{children}</TooltipProvider>
        <Toaster
          richColors
          closeButton
          position="top-right"
          toastOptions={{
            classNames: {
              closeButton:
                "size-7! [&_svg]:size-[22px]! hover:bg-[#fff0f2]! hover:text-news-red! focus-visible:bg-[#fff0f2]! focus-visible:text-news-red!",
            },
          }}
        />
      </body>
    </html>
  );
}
