import { market } from "@/config/store";

const CURRENCY_SUFFIX: Record<string, string> = { RSD: "RSD", EUR: "€", BAM: "KM", MKD: "ден" };

/** Deterministic money formatter (identical output on server and client). */
export function formatMoney(value: number, opts: { suffix?: boolean } = {}): string {
  const rounded = Math.round(value);
  const sign = rounded < 0 ? "−" : "";
  const grouped = Math.abs(rounded)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const suffix = opts.suffix === false ? "" : `\u00a0${CURRENCY_SUFFIX[market.currency] ?? market.currency}`;
  return `${sign}${grouped}${suffix}`;
}

export function formatKg(grams: number): string {
  if (grams < 1000) return `${grams} g`;
  const kg = grams / 1000;
  return `${Number.isInteger(kg) ? kg : kg.toFixed(1).replace(".", ",")} kg`;
}

/** Serbian plural for "porcija". */
export function portionsLabel(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return `${n} porcija`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n} porcije`;
  return `${n} porcija`;
}

export function pluralItems(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return `${n} artikal`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n} artikla`;
  return `${n} artikala`;
}

const DAYS = ["nedelja", "ponedeljak", "utorak", "sreda", "četvrtak", "petak", "subota"];
const MONTHS = [
  "januar", "februar", "mart", "april", "maj", "jun",
  "jul", "avgust", "septembar", "oktobar", "novembar", "decembar",
];

export function formatDay(d: Date, withDate = true): string {
  const day = DAYS[d.getDay()];
  return withDate ? `${day}, ${d.getDate()}. ${MONTHS[d.getMonth()]}` : day;
}

/** Server-side use only (admin, emails) — formats in the market time zone. */
export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat(market.locale, {
    timeZone: market.timeZone,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}
