import Link from "next/link";
import { brand } from "@/config/brand";

export function Logo({ tone = "dark", className = "" }: { tone?: "dark" | "light"; className?: string }) {
  const fg = tone === "dark" ? "text-ink" : "text-bone";
  return (
    <Link href="/" className={`group inline-flex items-center gap-2.5 ${fg} ${className}`} aria-label={`${brand.name} — početna`}>
      <span
        aria-hidden
        className={`grid size-10 place-items-center rounded-full border-2 border-current text-[13px] font-black tracking-tight [font-stretch:75%] transition-transform group-hover:-rotate-6 ${
          tone === "dark" ? "bg-paprika text-white border-paprika" : "bg-bone text-ink border-bone"
        }`}
      >
        {brand.monogram}
      </span>
      <span className="display text-[1.55rem] leading-none">{brand.name}</span>
    </Link>
  );
}
