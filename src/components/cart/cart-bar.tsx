"use client";

import { usePathname } from "next/navigation";
import { ArrowRight, Check, ShoppingBag, X } from "lucide-react";
import { FreeDeliveryBar } from "@/components/cart/cart-parts";
import { useCart } from "@/components/cart/use-cart";
import { cartUi, useCartUi } from "@/lib/cart-store";
import { formatMoney, pluralItems } from "@/lib/format";

const HIDDEN_ON = ["/korpa", "/placanje", "/porudzbina", "/proizvod/"];

/** Persistent bottom cart bar on phones — the cart is always one tap away. */
export function MobileCartBar() {
  const pathname = usePathname();
  const c = useCart();
  const { bump } = useCartUi();
  if (c.itemCount === 0 || HIDDEN_ON.some((p) => pathname.startsWith(p))) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
      <button
        type="button"
        onClick={() => cartUi.open()}
        className="w-full animate-fade-up rounded-2xl bg-ink p-3 text-left text-bone shadow-[var(--shadow-float)]"
      >
        <span className="flex items-center gap-3">
          <span key={bump} className="relative grid size-10 shrink-0 animate-pop place-items-center rounded-xl bg-white/10">
            <ShoppingBag className="size-5" aria-hidden />
            <span className="num absolute -top-1.5 -right-1.5 grid min-w-5 place-items-center rounded-full bg-paprika px-1 text-[11px] font-bold">
              {c.itemCount}
            </span>
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-bold">
              Korpa · <span className="num">{formatMoney(c.subtotal)}</span>
            </span>
            <span className="block truncate text-xs text-bone/70">
              {c.remainingForFree > 0 ? `Još ${formatMoney(c.remainingForFree)} do besplatne dostave` : c.freeThreshold !== null ? "Besplatna dostava ✓" : pluralItems(c.itemCount)}
            </span>
          </span>
          <span className="flex items-center gap-1 rounded-full bg-paprika px-4 py-2.5 text-sm font-bold">
            Korpa <ArrowRight className="size-4" aria-hidden />
          </span>
        </span>
        <span className="mt-2.5 block">
          <FreeDeliveryBar subtotal={c.subtotal} threshold={c.freeThreshold} compact />
        </span>
      </button>
    </div>
  );
}

/** Short confirmation after adding from a card — informative, auto-dismisses, never blocks. */
export function AddedToast() {
  const { notice } = useCartUi();
  const pathname = usePathname();
  const lifted = !HIDDEN_ON.some((p) => pathname.startsWith(p));
  return (
    <div aria-live="polite" className={`pointer-events-none fixed inset-x-0 z-50 flex justify-center px-3 md:top-24 md:right-6 md:bottom-auto md:left-auto md:justify-end ${lifted ? "bottom-32" : "bottom-24"}`}>
      {notice ? (
        <div key={notice.id} className="pointer-events-auto flex w-full max-w-sm animate-fade-up items-center gap-3 rounded-2xl bg-white p-3 shadow-[var(--shadow-float)] ring-1 ring-line">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-herb text-white">
            <Check className="size-5" aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-bold">Dodato: {notice.title}</span>
            <span className="block truncate text-xs text-muted">{notice.detail}</span>
          </span>
          <button type="button" onClick={() => cartUi.open()} className="rounded-full bg-ink px-3 py-2 text-xs font-bold text-bone max-md:hidden">
            Korpa
          </button>
          <button type="button" onClick={() => cartUi.dismiss()} className="grid size-8 place-items-center rounded-full text-muted hover:bg-cream" aria-label="Zatvori obaveštenje">
            <X className="size-4" aria-hidden />
          </button>
        </div>
      ) : null}
    </div>
  );
}
