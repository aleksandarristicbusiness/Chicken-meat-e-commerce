"use client";

import { useEffect, useState } from "react";
import { Clock, Truck } from "lucide-react";
import { market } from "@/config/store";
import { deliveryDates, minutesToCutoff, type DeliveryDate } from "@/lib/delivery";

type State = { next: DeliveryDate; minutes: number | null } | null;

function compute(): State {
  const now = new Date();
  const [next] = deliveryDates(now, 1);
  return next ? { next, minutes: minutesToCutoff(now) } : null;
}

/** Hook: next delivery date + minutes to cut-off. Null until mounted (time is client-only). */
export function useDeliveryEstimate() {
  const [state, setState] = useState<State>(null);
  useEffect(() => {
    const tick = () => setState(compute());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 60_000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);
  return state;
}

function fmtMinutes(m: number) {
  const h = Math.floor(m / 60);
  const min = m % 60;
  return h > 0 ? `${h} h ${min} min` : `${min} min`;
}

/** "Poručite u narednih 3 h 12 min → isporuka sutra, utorak 14. jun". Real cut-off from config, no fake urgency. */
export function DeliveryEstimate({ tone = "dark", className = "" }: { tone?: "dark" | "light"; className?: string }) {
  const s = useDeliveryEstimate();
  const muted = tone === "light" ? "text-bone/70" : "text-muted";
  return (
    <div className={`flex items-start gap-3 text-sm ${className}`} aria-live="polite">
      <Truck className={`mt-0.5 size-5 shrink-0 ${tone === "light" ? "text-bone" : "text-herb"}`} aria-hidden />
      <div className="min-h-10">
        {s ? (
          <>
            <p className="font-semibold">
              Isporuka {s.next.relative ? <span className="text-herb">{s.next.relative}, </span> : "već "}
              {s.next.label}
            </p>
            <p className={`flex items-center gap-1 ${muted}`}>
              <Clock className="size-3.5" aria-hidden />
              {s.minutes !== null
                ? `Poručite u narednih ${fmtMinutes(s.minutes)}`
                : `Porudžbine do ${market.cutoffHour}h isporučujemo sledećeg dana isporuke`}
            </p>
          </>
        ) : (
          <>
            <p className="font-semibold">Isporuka sledećeg dana isporuke</p>
            <p className={muted}>Za porudžbine do {market.cutoffHour}h</p>
          </>
        )}
      </div>
    </div>
  );
}
