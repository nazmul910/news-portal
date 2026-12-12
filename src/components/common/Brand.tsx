import Link from "next/link";
export default function Brand({
  compact = false,
  inverse = false,
}: {
  compact?: boolean;
  inverse?: boolean;
}) {
  return (
    <Link
      href="/"
      aria-label="DEMO NEWS প্রচ্ছদ"
      className={
        "brand sidebar-collapsed:hidden inline-flex items-center gap-[0.12em] font-masthead leading-none font-black tracking-[-0.085em] whitespace-nowrap text-[#121212] hover:text-[#121212] " +
        (compact
          ? "text-[34px]"
          : "text-[clamp(40px,5.2vw,78px)] compact:text-[46px]")
      }
    >
      <span className={inverse ? "text-white" : undefined}>DEMO</span>
      <b
        className={
          inverse ? "font-black text-[#f03550]" : "font-black text-news-red"
        }
      >
        NEWS
      </b>
    </Link>
  );
}
