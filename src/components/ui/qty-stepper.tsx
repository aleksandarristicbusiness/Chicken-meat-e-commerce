"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import { MAX_QTY } from "@/lib/pricing";

export function QtyStepper({
  value,
  onChange,
  label,
  size = "md",
  min = 0,
  tone = "light",
  className = "",
}: {
  value: number;
  onChange: (next: number) => void;
  label: string;
  size?: "sm" | "md" | "lg";
  min?: number;
  tone?: "light" | "dark";
  className?: string;
}) {
  const h = size === "lg" ? "h-13" : size === "sm" ? "h-9" : "h-11";
  const w = size === "lg" ? "w-13" : size === "sm" ? "w-9" : "w-11";
  const base =
    tone === "dark"
      ? "bg-ink text-bone"
      : "bg-white text-ink ring-1 ring-inset ring-line";
  const btn = `grid ${w} place-items-center rounded-full transition-colors ${
    tone === "dark" ? "hover:bg-white/10" : "hover:bg-cream"
  } disabled:opacity-35`;
  const removing = value <= 1 && min === 0;
  return (
    <div
      className={`inline-flex ${h} items-stretch rounded-full ${base} ${className}`}
      role="group"
      aria-label={`Količina: ${label}`}
    >
      <button
        type="button"
        className={btn}
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label={removing ? `Ukloni ${label}` : `Smanji količinu: ${label}`}
      >
        {removing ? <Trash2 className="size-4" aria-hidden /> : <Minus className="size-4" aria-hidden />}
      </button>
      <output className="num grid min-w-8 place-items-center text-base font-bold" aria-live="polite">
        {value}
      </output>
      <button
        type="button"
        className={btn}
        onClick={() => onChange(value + 1)}
        disabled={value >= MAX_QTY}
        aria-label={`Povećaj količinu: ${label}`}
      >
        <Plus className="size-4" aria-hidden />
      </button>
    </div>
  );
}
