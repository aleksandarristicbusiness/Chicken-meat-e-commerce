import { STATUS_LABEL, type OrderStatus } from "@/lib/db";

const TONE: Record<OrderStatus, string> = {
  nova: "bg-paprika text-white",
  "ceka-placanje": "bg-amber-200 text-amber-950",
  potvrdjena: "bg-herb-soft text-herb",
  "u-pripremi": "bg-herb-soft text-herb",
  "na-putu": "bg-ink text-bone",
  isporucena: "bg-sand text-ink-3",
  otkazana: "bg-sand text-muted line-through",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap ${TONE[status]}`}>{STATUS_LABEL[status]}</span>;
}
