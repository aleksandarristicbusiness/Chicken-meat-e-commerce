import { formatMoney } from "@/lib/format";
import { pricePerKg } from "@/lib/pricing";
import { t } from "@/i18n/sr";
import type { Availability, Label } from "@/lib/types";

export function Price({
  price,
  compareAt,
  grams,
  approx,
  size = "md",
  tone = "dark",
}: {
  price: number;
  compareAt?: number;
  grams?: number;
  approx?: boolean;
  size?: "sm" | "md" | "lg";
  tone?: "dark" | "light";
}) {
  const main = size === "lg" ? "text-3xl md:text-4xl" : size === "sm" ? "text-base" : "text-xl";
  const muted = tone === "light" ? "text-bone/70" : "text-muted";
  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
      <span className={`num font-extrabold tracking-tight ${main}`}>{formatMoney(price)}</span>
      {compareAt && compareAt > price ? (
        <s className={`num text-sm ${muted}`} aria-label={`Prethodna cena ${formatMoney(compareAt)}`}>
          {formatMoney(compareAt)}
        </s>
      ) : null}
      {grams ? (
        <span className={`ticket text-xs ${muted}`}>
          {approx ? "≈ " : ""}
          {formatMoney(pricePerKg(price, grams))}/kg
        </span>
      ) : null}
    </div>
  );
}

const LABEL_STYLE: Record<Label, string> = {
  bestseller: "bg-paprika text-white",
  akcija: "bg-paprika text-white",
  novo: "bg-herb text-white",
  "bez-kostiju": "bg-white/95 text-ink ring-1 ring-ink/10",
  marinirano: "bg-paprika-soft text-paprika-dark",
  "za-rostilj": "bg-ink text-bone",
  porodicno: "bg-cream text-ink ring-1 ring-ink/10",
};

export function LabelBadges({ labels, max = 2, className = "" }: { labels: Label[]; max?: number; className?: string }) {
  if (!labels.length) return null;
  return (
    <ul className={`flex flex-wrap gap-1.5 ${className}`}>
      {labels.slice(0, max).map((l) => (
        <li key={l} className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider ${LABEL_STYLE[l]}`}>
          {t.labels[l]}
        </li>
      ))}
    </ul>
  );
}

export function AvailabilityDot({ value, className = "" }: { value: Availability; className?: string }) {
  const color = value === "in_stock" ? "bg-herb" : value === "limited" ? "bg-amber-500" : "bg-muted";
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${className}`}>
      <span className={`relative inline-flex size-2 rounded-full ${color}`}>
        {value === "in_stock" ? <span className="absolute inset-0 animate-ping rounded-full bg-herb/50 [animation-duration:2.4s]" /> : null}
      </span>
      {t.availability[value]}
    </span>
  );
}

/** Small "ticket" note that marks serving-suggestion / placeholder imagery honestly. */
export function ImageNote({ note }: { note?: string }) {
  if (!note) return null;
  return (
    <span className="pointer-events-none absolute bottom-2 left-2 rounded bg-ink/70 px-1.5 py-0.5 text-[10px] font-medium text-bone backdrop-blur-sm">
      {note}
    </span>
  );
}
