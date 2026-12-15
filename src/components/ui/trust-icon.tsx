import { Barcode, Leaf, ShieldCheck, Snowflake, Thermometer, Truck, type LucideIcon } from "lucide-react";
import type { TrustIcon as TrustIconId } from "@/data/marketing";

const ICONS: Record<TrustIconId, LucideIcon> = {
  snowflake: Snowflake,
  shield: ShieldCheck,
  barcode: Barcode,
  thermometer: Thermometer,
  truck: Truck,
  leaf: Leaf,
};

export function TrustIcon({ icon, className = "size-6" }: { icon: TrustIconId; className?: string }) {
  const Icon = ICONS[icon];
  return <Icon className={className} aria-hidden strokeWidth={1.75} />;
}
