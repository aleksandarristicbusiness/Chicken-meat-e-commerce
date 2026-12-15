"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Banknote, Plus, ShieldCheck, Snowflake } from "lucide-react";
import { useCatalog } from "@/components/providers/catalog-context";
import { useAddToCart } from "@/components/cart/use-add";
import { DeliveryEstimate } from "@/components/shop/delivery-estimate";
import { AvailabilityDot, Price } from "@/components/ui/atoms";
import { QtyStepper } from "@/components/ui/qty-stepper";
import { freeDeliveryThreshold, market } from "@/config/store";
import { track } from "@/lib/analytics";
import { formatKg, formatMoney, portionsLabel } from "@/lib/format";
import { bundleValue, pricePerKg } from "@/lib/pricing";

type Props = { kind: "product"; id: string } | { kind: "bundle"; id: string };

export function BuyBox(props: Props) {
  const catalog = useCatalog();
  const router = useRouter();
  const add = useAddToCart();
  const product = props.kind === "product" ? catalog.products.find((p) => p.id === props.id) : undefined;
  const bundle = props.kind === "bundle" ? catalog.bundles.find((b) => b.id === props.id) : undefined;
  const [variantId, setVariantId] = useState(product?.defaultVariant ?? "");
  const [qty, setQty] = useState(1);
  const [showSticky, setShowSticky] = useState(false);
  const anchor = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = anchor.current;
    if (!el) return;
    // Scroll listener rather than IntersectionObserver: a fast jump (fling, scroll restore)
    // can carry the anchor from below to above the viewport without an intersection change.
    let raf = 0;
    const update = () => {
      raf = 0;
      setShowSticky(el.getBoundingClientRect().bottom < 0);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const name = product?.name ?? bundle?.name ?? "";
  useEffect(() => {
    if (!name) return;
    track("view_item", { item_id: props.id, item_name: name });
  }, [props.id, name]);

  if (!product && !bundle) return null;

  const variant = product ? (product.variants.find((v) => v.id === variantId) ?? product.variants[0]) : undefined;
  const value = bundle ? bundleValue(catalog, bundle) : undefined;
  const price = variant ? variant.price : bundle!.price;
  const grams = variant ? variant.grams : value!.grams;
  const availability = (product ?? bundle)!.availability;
  const soldOut = availability === "out_of_stock";
  const item = product ? { type: "product" as const, id: product.id, variantId: variant!.id } : { type: "bundle" as const, id: bundle!.id };
  const info = { name, variantLabel: variant?.label, price };
  const total = price * qty;

  const doAdd = (thenCheckout = false) => {
    add(item, qty, info, { openDrawer: !thenCheckout });
    if (thenCheckout) router.push("/placanje");
  };

  return (
    <>
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Price
            price={price}
            compareAt={variant ? variant.compareAtPrice : value!.savings > 0 ? value!.total : undefined}
            grams={grams}
            approx={variant?.approxWeight}
            size="lg"
          />
          <AvailabilityDot value={availability} />
        </div>
        {bundle && value && value.savings > 0 ? (
          <p className="-mt-3 text-sm font-semibold text-paprika">
            Uštedite {formatMoney(value.savings)} u odnosu na pojedinačnu kupovinu
          </p>
        ) : null}

        {product && product.variants.length > 1 ? (
          <fieldset>
            <legend className="mb-2 text-sm font-bold">Pakovanje</legend>
            <div role="radiogroup" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {product.variants.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  role="radio"
                  aria-checked={v.id === variant!.id}
                  onClick={() => setVariantId(v.id)}
                  className="chip h-auto flex-col items-start gap-0.5 rounded-2xl px-3.5 py-2.5 text-left"
                >
                  <span className="font-bold">{v.label}</span>
                  <span className="num text-xs opacity-75">
                    {formatMoney(v.price)} · {formatMoney(pricePerKg(v.price, v.grams))}/kg
                  </span>
                </button>
              ))}
            </div>
          </fieldset>
        ) : null}

        <p className="-mt-1 text-sm text-muted">
          {variant?.approxWeight ? `Težina je približna (≈ ${formatKg(variant.grams)}); naplaćuje se cena navedenog pakovanja. ` : ""}
          {bundle ? `Ukupno ${formatKg(grams)} · ` : ""}≈ {portionsLabel(variant ? variant.portions : bundle!.portions)}
        </p>

        <div ref={anchor} className="flex flex-col gap-3">
          {soldOut ? (
            <button type="button" disabled className="btn min-h-14 w-full bg-sand text-muted">
              Trenutno nema na stanju
            </button>
          ) : (
            <>
              <div className="flex gap-3">
                <QtyStepper value={qty} onChange={setQty} min={1} size="lg" label={name} />
                <button type="button" className="btn btn-primary min-h-13 min-w-0 flex-1 px-4 text-base sm:px-6" onClick={() => doAdd()}>
                  <Plus className="size-5 shrink-0" aria-hidden />
                  <span className="flex flex-col items-start leading-tight sm:flex-row sm:items-center sm:gap-1">
                    <span>Dodaj u korpu</span>
                    <span className="num text-sm font-semibold opacity-90 sm:text-base sm:font-bold sm:opacity-100">
                      <span className="hidden sm:inline" aria-hidden>· </span>
                      {formatMoney(total)}
                    </span>
                  </span>
                </button>
              </div>
              <button type="button" className="btn btn-outline min-h-12 w-full" onClick={() => doAdd(true)}>
                Kupi odmah
              </button>
            </>
          )}
        </div>

        <div className="rounded-2xl bg-white p-4 ring-1 ring-line">
          <DeliveryEstimate />
          <ul className="mt-3 grid gap-2 border-t border-line pt-3 text-sm text-muted">
            <li className="flex items-center gap-2">
              <Snowflake className="size-4 text-herb" aria-hidden /> Isporuka u hladnom lancu 0–{market.coldChain.maxTempC} °C
            </li>
            <li className="flex items-center gap-2">
              <Banknote className="size-4 text-herb" aria-hidden /> Plaćanje pouzećem
              {freeDeliveryThreshold !== null ? ` · besplatna dostava od ${formatMoney(freeDeliveryThreshold)}` : ""}
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-herb" aria-hidden /> Ako proizvod ne odgovara poručenom, zamenjujemo ga ili vraćamo novac*
            </li>
          </ul>
          <p className="mt-2 text-[11px] text-muted">* Uslovi reklamacije: PLACEHOLDER — potvrditi sa vlasnikom.</p>
        </div>
      </div>

      {/* Mobile sticky add bar (replaces the cart bar on product pages) */}
      {!soldOut ? (
        <div
          className={`fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bone/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur transition-transform duration-300 md:hidden ${
            showSticky ? "translate-y-0" : "translate-y-full"
          }`}
          aria-hidden={!showSticky}
          inert={!showSticky}
        >
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">{name}</p>
              <p className="num truncate text-xs text-muted">
                {variant ? `${variant.label} · ` : ""}
                {formatMoney(pricePerKg(price, grams))}/kg
              </p>
            </div>
            <button type="button" className="btn btn-primary min-h-12 px-5" onClick={() => doAdd()}>
              <Plus className="size-4" aria-hidden />
              <span>
                Dodaj · <span className="num">{formatMoney(total)}</span>
              </span>
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
