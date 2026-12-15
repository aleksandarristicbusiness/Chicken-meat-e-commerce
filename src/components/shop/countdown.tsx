"use client";

import { useEffect, useState } from "react";

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60) };
}

/** Countdown to a REAL campaign end. Renders nothing before mount and hides itself after expiry. */
export function Countdown({ endsAt, onDark = false }: { endsAt: string; onDark?: boolean }) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const end = new Date(endsAt).getTime();
    const tick = () => setLeft(end - Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 30_000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [endsAt]);
  if (left === null || left <= 0) return null;
  const p = parts(left);
  const cell = `num rounded-lg px-2.5 py-1.5 text-center ${onDark ? "bg-white/10" : "bg-cream"}`;
  return (
    <div className="flex items-center gap-1.5" role="timer" aria-label={`Ističe za ${p.d} dana, ${p.h} sati i ${p.m} minuta`}>
      <span className={cell}>
        <strong className="block text-lg leading-none">{p.d}</strong>
        <span className="text-[10px] uppercase opacity-70">dana</span>
      </span>
      <span className={cell}>
        <strong className="block text-lg leading-none">{p.h}</strong>
        <span className="text-[10px] uppercase opacity-70">sati</span>
      </span>
      <span className={cell}>
        <strong className="block text-lg leading-none">{p.m}</strong>
        <span className="text-[10px] uppercase opacity-70">min</span>
      </span>
    </div>
  );
}
