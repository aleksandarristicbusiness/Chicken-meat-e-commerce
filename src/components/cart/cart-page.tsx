"use client";

import Link from "next/link";
import { ArrowRight, Banknote, ShieldCheck, ShoppingBag, Snowflake } from "lucide-react";
import { CartLines, CartSummaryRows, CartUpsells, FreeDeliveryBar } from "@/components/cart/cart-parts";
import { useCart } from "@/components/cart/use-cart";
import { PostalChecker } from "@/components/shop/postal-checker";
import { market } from "@/config/store";
import { useCartReady } from "@/lib/cart-store";
import { formatMoney, pluralItems } from "@/lib/format";
import { t } from "@/i18n/sr";

export function CartPage() {
  const c = useCart();
  const ready = useCartReady();

  if (!ready) return <div className="h-80 animate-pulse rounded-[var(--radius-card)] bg-cream" aria-busy />;

  if (!c.lines.length) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center">
        <div className="grid size-16 place-items-center rounded-full bg-cream">
          <ShoppingBag className="size-7 text-muted" aria-hidden />
        </div>
        <p className="display text-4xl">{t.cart.empty}</p>
        <p className="text-muted">{t.cart.emptyHint}</p>
        <div className="flex flex-wrap justify-center gap-2">
          <Link href="/prodavnica" className="btn btn-primary">
            {t.cta.shopNow}
          </Link>
          <Link href="/paketi" className="btn btn-outline">
            Pogledaj pakete
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
      <div className="min-w-0 lg:col-span-7">
        <p className="mb-4 text-sm text-muted">{pluralItems(c.itemCount)} u korpi</p>
        <div className="rounded-[var(--radius-card)] bg-white px-4 ring-1 ring-line sm:px-6">
          <CartLines lines={c.lines} />
        </div>
        <div className="mt-8">
          <CartUpsells limit={4} />
        </div>
      </div>

      <aside className="min-w-0 lg:col-span-5">
        <div className="space-y-4 lg:sticky lg:top-24">
          <div className="rounded-[var(--radius-card)] bg-white p-5 ring-1 ring-line">
            <FreeDeliveryBar subtotal={c.subtotal} threshold={c.freeThreshold} />
            <div className="mt-5">
              <CartSummaryRows subtotal={c.subtotal} deliveryFee={c.deliveryFee} total={c.subtotal + (c.deliveryFee ?? 0)} />
            </div>
            {c.belowMinimum ? (
              <p className="mt-4 rounded-xl bg-paprika-soft px-3 py-2 text-sm text-paprika-dark">
                {t.cart.minOrder} {formatMoney(c.minOrder)}. Dodajte još {formatMoney(c.minOrder - c.subtotal)}.
              </p>
            ) : null}
            <Link
              href="/placanje"
              aria-disabled={c.belowMinimum}
              onClick={(e) => {
                if (c.belowMinimum) e.preventDefault();
              }}
              className={`btn btn-primary mt-5 min-h-14 w-full text-base ${c.belowMinimum ? "pointer-events-none opacity-45" : ""}`}
            >
              {t.cta.checkout} <ArrowRight className="size-4" aria-hidden />
            </Link>
            <ul className="mt-4 space-y-1.5 text-sm text-muted">
              <li className="flex items-center gap-2">
                <Banknote className="size-4" aria-hidden /> Plaćanje pouzećem
              </li>
              <li className="flex items-center gap-2">
                <Snowflake className="size-4" aria-hidden /> Dostava u hladnom lancu 0–{market.coldChain.maxTempC} °C
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="size-4" aria-hidden /> Kupovina bez registracije
              </li>
            </ul>
          </div>
          <div className="rounded-[var(--radius-card)] bg-cream p-5">
            <PostalChecker tone="dark" />
          </div>
        </div>
      </aside>
    </div>
  );
}
