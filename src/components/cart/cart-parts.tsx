"use client";

import Image from "next/image";
import Link from "next/link";
import { Plus, Truck } from "lucide-react";
import { useCart } from "@/components/cart/use-cart";
import { useAddToCart } from "@/components/cart/use-add";
import { QtyStepper } from "@/components/ui/qty-stepper";
import { cart } from "@/lib/cart-store";
import { deliveryFrom } from "@/config/store";
import { formatMoney } from "@/lib/format";
import type { PricedLine } from "@/lib/pricing";
import { cartSuggestions } from "@/lib/recommend";
import { t } from "@/i18n/sr";

export function FreeDeliveryBar({ subtotal, threshold, compact = false }: { subtotal: number; threshold: number | null; compact?: boolean }) {
  if (threshold === null) return null;
  const pct = Math.min(100, Math.round((subtotal / threshold) * 100));
  const remaining = Math.max(0, threshold - subtotal);
  return (
    <div>
      {!compact ? (
        <p className="mb-2 flex items-center gap-2 text-sm font-semibold">
          <Truck className={`size-4 ${remaining === 0 ? "text-herb" : "text-paprika"}`} aria-hidden />
          {remaining === 0 ? (
            <span className="text-herb">{t.cart.freeUnlocked} ✓</span>
          ) : (
            <span>
              Još <strong className="num">{formatMoney(remaining)}</strong> do besplatne dostave
            </span>
          )}
        </p>
      ) : null}
      <div
        className={`overflow-hidden rounded-full bg-sand ${compact ? "h-1" : "h-2"}`}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={threshold}
        aria-valuenow={Math.min(subtotal, threshold)}
        aria-label="Napredak do besplatne dostave"
      >
        <div
          className={`h-full rounded-full transition-[width] duration-500 ${remaining === 0 ? "bg-herb" : "bg-paprika"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function CartLines({ lines, onNavigate }: { lines: PricedLine[]; onNavigate?: () => void }) {
  return (
    <ul className="divide-y divide-line">
      {lines.map((l) => (
        <li key={l.key} className={`flex gap-3 py-4 ${l.available ? "" : "opacity-60"}`}>
          <Link href={l.href} onClick={onNavigate} className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-cream">
            <Image src={l.image} alt="" fill sizes="80px" className="object-cover" />
          </Link>
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <Link href={l.href} onClick={onNavigate} className="font-bold leading-tight hover:underline">
                  {l.name}
                </Link>
                <p className="ticket text-xs text-muted">{l.variantLabel}</p>
                {!l.available ? <p className="text-xs font-semibold text-paprika">Trenutno nije dostupno — neće biti naručeno</p> : null}
              </div>
              <div className="text-right">
                <p className="num font-bold">{formatMoney(l.lineTotal)}</p>
                {l.item.qty > 1 ? <p className="num text-xs text-muted">{formatMoney(l.unitPrice)} / kom</p> : null}
              </div>
            </div>
            <div className="flex items-center justify-between">
              <QtyStepper value={l.item.qty} onChange={(q) => cart.setQty(l.key, q)} label={`${l.name} ${l.variantLabel}`} size="sm" />
              <button type="button" onClick={() => cart.remove(l.key)} className="text-xs font-semibold text-muted underline-offset-2 hover:text-ink hover:underline">
                {t.cart.remove}
              </button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function CartUpsells({ limit = 3, onNavigate }: { limit?: number; onNavigate?: () => void }) {
  const { catalog, items, remainingForFree } = useCart();
  const add = useAddToCart();
  const suggestions = cartSuggestions(catalog, items, remainingForFree, limit);
  if (!suggestions.length) return null;
  return (
    <section aria-labelledby="upsell-title">
      <h3 id="upsell-title" className="eyebrow mb-3 text-muted">
        {t.cart.upsellTitle}
      </h3>
      <ul className="no-scrollbar -mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-1">
        {suggestions.map((s) => {
          const name = s.kind === "product" ? s.product.name : s.bundle.name;
          const img = s.kind === "product" ? s.product.images[0].src : s.bundle.image.src;
          const href = `/proizvod/${s.kind === "product" ? s.product.slug : s.bundle.slug}`;
          const variant = s.kind === "product" ? s.product.variants.find((v) => v.id === s.variantId) : undefined;
          return (
            <li key={name} className="w-56 shrink-0 snap-start rounded-2xl bg-white p-2.5 ring-1 ring-line">
              <div className="flex gap-2.5">
                <Link href={href} onClick={onNavigate} className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-cream">
                  <Image src={img} alt="" fill sizes="64px" className="object-cover" />
                </Link>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-bold text-herb">{s.reason}</p>
                  <Link href={href} onClick={onNavigate} className="block truncate text-sm font-bold hover:underline">
                    {name}
                  </Link>
                  <p className="num text-xs text-muted">
                    {variant ? `${variant.label} · ` : ""}
                    {formatMoney(s.price)}
                    {s.kind === "bundle" && s.savings > 0 ? ` · −${formatMoney(s.savings)}` : ""}
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="btn mt-2 min-h-9 w-full bg-cream px-3 text-sm hover:bg-sand"
                onClick={() =>
                  s.kind === "product"
                    ? add({ type: "product", id: s.product.id, variantId: s.variantId }, 1, {
                        name: s.product.name,
                        variantLabel: variant?.label,
                        price: s.price,
                      })
                    : add({ type: "bundle", id: s.bundle.id }, 1, { name: s.bundle.name, price: s.price })
                }
              >
                <Plus className="size-3.5" aria-hidden /> Dodaj
                <span className="sr-only">: {name}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function CartSummaryRows({ subtotal, deliveryFee, total, showTotal = true }: { subtotal: number; deliveryFee: number | null; total?: number; showTotal?: boolean }) {
  return (
    <dl className="space-y-1.5 text-sm">
      <div className="flex justify-between">
        <dt className="text-muted">{t.cart.subtotal}</dt>
        <dd className="num font-semibold">{formatMoney(subtotal)}</dd>
      </div>
      <div className="flex justify-between">
        <dt className="text-muted">{t.cart.delivery}</dt>
        <dd className={`num font-semibold ${deliveryFee === 0 ? "text-herb" : ""}`}>
          {deliveryFee === null ? (
            <span className="font-normal text-muted">od {formatMoney(deliveryFrom)} · prema adresi</span>
          ) : deliveryFee === 0 ? (
            t.cart.deliveryFree
          ) : (
            formatMoney(deliveryFee)
          )}
        </dd>
      </div>
      {showTotal && total !== undefined ? (
        <div className="flex justify-between border-t border-line pt-2.5 text-base">
          <dt className="font-bold">{t.cart.total}</dt>
          <dd className="num font-extrabold">{formatMoney(total)}</dd>
        </div>
      ) : null}
    </dl>
  );
}
