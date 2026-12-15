import { market } from "@/config/store";
import { formatDay } from "@/lib/format";

type Parts = { y: number; m: number; d: number; hour: number; minute: number };

function zonedParts(now: Date): Parts {
  const f = new Intl.DateTimeFormat("en-GB", {
    timeZone: market.timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const p = Object.fromEntries(f.formatToParts(now).map((x) => [x.type, x.value]));
  return { y: +p.year, m: +p.month, d: +p.day, hour: +p.hour, minute: +p.minute };
}

export type DeliveryDate = { iso: string; label: string; short: string; relative?: string };

/** Next available delivery dates, respecting the order cut-off and delivery weekdays. */
export function deliveryDates(now: Date, count = 5): DeliveryDate[] {
  const t = zonedParts(now);
  const base = new Date(Date.UTC(t.y, t.m - 1, t.d, 12));
  const startOffset = t.hour < market.cutoffHour ? 1 : 2;
  const out: DeliveryDate[] = [];
  for (let i = startOffset; out.length < count && i < startOffset + 14; i++) {
    const d = new Date(base.getTime() + i * 86_400_000);
    if (!market.deliveryDays.includes(d.getUTCDay())) continue;
    const local = new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
    out.push({
      iso: d.toISOString().slice(0, 10),
      label: formatDay(local),
      short: formatDay(local, false),
      relative: i === 1 ? "sutra" : i === 2 ? "prekosutra" : undefined,
    });
  }
  return out;
}

/** Minutes left until today's cut-off (null when already past). */
export function minutesToCutoff(now: Date): number | null {
  const t = zonedParts(now);
  const mins = market.cutoffHour * 60 - (t.hour * 60 + t.minute);
  return mins > 0 ? mins : null;
}
