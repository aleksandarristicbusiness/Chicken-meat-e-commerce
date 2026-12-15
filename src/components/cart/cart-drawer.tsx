"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { ArrowRight, Banknote, ShieldCheck, ShoppingBag, Snowflake, X } from "lucide-react";
import { CartLines, CartSummaryRows, CartUpsells, FreeDeliveryBar } from "@/components/cart/cart-parts";
import { useCart } from "@/components/cart/use-cart";
import { market } from "@/config/store";
import { track } from "@/lib/analytics";
import { cartUi, useCartReady, useCartUi } from "@/lib/cart-store";
import { formatMoney, pluralItems } from "@/lib/format";
import { t } from "@/i18n/sr";

export function CartDrawer() {
  const { open } = useCartUi();
  const ref = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  const c = useCart();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      document.documentElement.style.overflow = "hidden";
      track("view_cart", { currency: market.currency, value: c.subtotal });
    } else if (!open && d.open) {
      d.close();
    }
    if (!open) document.documentElement.style.overflow = "";
    // eslint-disable-next-line react-hooks/exhaustive-deps -- track only when opening
  }, [open]);

  useEffect(() => {
    cartUi.close();
  }, [pathname]);

  const close = () => cartUi.close();

  return (
    <dialog
      ref={ref}
      onClose={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      aria-labelledby="cart-title"
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-dvh w-full max-w-md bg-bone p-0 text-ink shadow-[var(--shadow-float)] backdrop:bg-ink/50 backdrop:backdrop-blur-[2px] open:animate-slide-in sm:rounded-l-3xl"
    >
      <div className="flex h-full flex-col">
        <header className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 id="cart-title" className="text-lg font-extrabold">
            {t.cart.title}
            {c.itemCount > 0 ? <span className="ml-2 text-sm font-semibold text-muted">({pluralItems(c.itemCount)})</span> : null}
          </h2>
          <button type="button" onClick={close} className="grid size-11 place-items-center rounded-full hover:bg-cream" aria-label="Zatvori korpu">
            <X className="size-5" aria-hidden />
          </button>
        </header>

        {c.lines.length === 0 ? (
          <EmptyCart onNavigate={close} />
        ) : (
          <>
            <div className="border-b border-line bg-white px-5 py-3.5">
              <FreeDeliveryBar subtotal={c.subtotal} threshold={c.freeThreshold} />
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain px-5">
              <CartLines lines={c.lines} onNavigate={close} />
              <div className="pb-5">
                <CartUpsells onNavigate={close} />
              </div>
            </div>
            <footer className="border-t border-line bg-white px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <CartSummaryRows subtotal={c.subtotal} deliveryFee={c.deliveryFee} showTotal={false} />
              {c.belowMinimum ? (
                <p className="mt-3 rounded-xl bg-paprika-soft px-3 py-2 text-sm text-paprika-dark">
                  {t.cart.minOrder} {formatMoney(c.minOrder)}. Dodajte još {formatMoney(c.minOrder - c.subtotal)}.
                </p>
              ) : null}
              <Link
                href="/placanje"
                onClick={(e) => {
                  if (c.belowMinimum) e.preventDefault();
                }}
                aria-disabled={c.belowMinimum}
                className={`btn btn-primary mt-4 w-full min-h-14 text-base ${c.belowMinimum ? "pointer-events-none opacity-45" : ""}`}
              >
                {t.cta.checkout} · <span className="num">{formatMoney(c.subtotal + (c.deliveryFee ?? 0))}</span>
                <ArrowRight className="size-4" aria-hidden />
              </Link>
              <ul className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-muted">
                <li className="flex items-center gap-1">
                  <Banknote className="size-3.5" aria-hidden /> Plaćanje pouzećem
                </li>
                <li className="flex items-center gap-1">
                  <Snowflake className="size-3.5" aria-hidden /> Hladan lanac 0–{market.coldChain.maxTempC} °C
                </li>
                <li className="flex items-center gap-1">
                  <ShieldCheck className="size-3.5" aria-hidden /> Bez registracije
                </li>
              </ul>
            </footer>
          </>
        )}
      </div>
    </dialog>
  );
}

function EmptyCart({ onNavigate }: { onNavigate: () => void }) {
  const ready = useCartReady();
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
      <div className="grid size-16 place-items-center rounded-full bg-cream">
        <ShoppingBag className="size-7 text-muted" aria-hidden />
      </div>
      <div>
        <p className="text-lg font-bold">{ready ? t.cart.empty : "…"}</p>
        <p className="mt-1 text-sm text-muted">{t.cart.emptyHint}</p>
      </div>
      <div className="flex w-full flex-col gap-2">
        <Link href="/prodavnica" onClick={onNavigate} className="btn btn-primary w-full">
          {t.cta.shopNow}
        </Link>
        <Link href="/paketi" onClick={onNavigate} className="btn btn-outline w-full">
          Pogledaj pakete
        </Link>
      </div>
    </div>
  );
}
