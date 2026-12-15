"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useState } from "react";
import { Plus } from "lucide-react";
import { useAddToCart } from "@/components/cart/use-add";
import { AvailabilityDot, ImageNote, LabelBadges, Price } from "@/components/ui/atoms";
import { QtyStepper } from "@/components/ui/qty-stepper";
import { cart, useCartItems } from "@/lib/cart-store";
import { portionsLabel } from "@/lib/format";
import { cartKey } from "@/lib/pricing";
import type { Product } from "@/lib/types";

export function ProductCard({
  product,
  layout = "grid",
  eager = false,
}: {
  product: Product;
  /** "grid": horizontal on phones, vertical from sm. "rail": always vertical. */
  layout?: "grid" | "rail";
  eager?: boolean;
}) {
  const [variantId, setVariantId] = useState(product.defaultVariant);
  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const items = useCartItems();
  const add = useAddToCart();
  const groupId = useId();
  const key = cartKey({ type: "product", id: product.id, variantId: variant.id });
  const inCart = items.find((i) => cartKey(i) === key)?.qty ?? 0;
  const soldOut = product.availability === "out_of_stock";
  const href = `/proizvod/${product.slug}`;
  const horizontal = layout === "grid";
  const image = product.images[0];

  return (
    <article
      className={`group card relative flex overflow-hidden ${
        horizontal ? "flex-row sm:flex-col" : "flex-col"
      }`}
    >
      <Link
        href={href}
        className={`relative block shrink-0 overflow-hidden bg-cream ${
          horizontal ? "w-[38%] sm:w-full sm:aspect-[4/3]" : "aspect-[4/3]"
        }`}
        tabIndex={-1}
        aria-hidden
      >
        <Image
          src={image.src}
          alt=""
          fill
          sizes={horizontal ? "(min-width: 1024px) 25vw, (min-width: 640px) 45vw, 40vw" : "(min-width: 1024px) 25vw, 80vw"}
          className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          loading={eager ? "eager" : "lazy"}
        />
        <ImageNote note={image.note} />
        <LabelBadges labels={product.labels} className="absolute top-2.5 left-2.5" max={horizontal ? 1 : 2} />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-3 p-3.5 sm:p-4">
        <div className="min-w-0">
          <h3 className="text-[1.05rem] leading-tight font-bold sm:text-lg">
            <Link href={href} className="after:absolute after:inset-0 after:content-[''] hover:underline sm:after:hidden">
              {product.name}
            </Link>
          </h3>
          <p className="mt-1 line-clamp-2 text-sm text-muted max-sm:hidden">{product.short}</p>
        </div>

        {product.variants.length > 1 ? (
          <div role="radiogroup" aria-labelledby={`${groupId}-l`} className="relative z-10 flex flex-wrap gap-1.5">
            <span id={`${groupId}-l`} className="sr-only">
              Pakovanje za {product.name}
            </span>
            {product.variants.map((v) => (
              <button
                key={v.id}
                type="button"
                role="radio"
                aria-checked={v.id === variant.id}
                onClick={() => setVariantId(v.id)}
                className="chip min-h-8 px-2.5 text-xs sm:min-h-9 sm:px-3 sm:text-sm"
              >
                {v.label}
              </button>
            ))}
          </div>
        ) : (
          <p className="ticket text-xs text-muted">
            Pakovanje: <span className="text-ink">{variant.label}</span>
          </p>
        )}

        <div className="mt-auto flex flex-col gap-3">
          <div className="flex items-end justify-between gap-2">
            <div>
              <Price price={variant.price} compareAt={variant.compareAtPrice} grams={variant.grams} approx={variant.approxWeight} />
              <p className="mt-0.5 text-xs text-muted">
                {variant.approxWeight ? `≈ ${(variant.grams / 1000).toString().replace(".", ",")} kg · ` : ""}≈{" "}
                {portionsLabel(variant.portions)}
              </p>
            </div>
            {product.availability !== "in_stock" ? <AvailabilityDot value={product.availability} className="max-sm:hidden" /> : null}
          </div>

          <div className="relative z-10">
            {soldOut ? (
              <button type="button" disabled className="btn w-full bg-sand text-muted">
                Trenutno nema
              </button>
            ) : inCart > 0 ? (
              <div className="flex items-center gap-2">
                <QtyStepper
                  value={inCart}
                  onChange={(q) => cart.setQty(key, q)}
                  label={`${product.name} ${variant.label}`}
                  tone="dark"
                  className="w-full justify-between"
                />
              </div>
            ) : (
              <button
                type="button"
                className="btn btn-dark w-full min-h-11 px-4"
                onClick={() =>
                  add({ type: "product", id: product.id, variantId: variant.id }, 1, {
                    name: product.name,
                    variantLabel: variant.label,
                    price: variant.price,
                  })
                }
              >
                <Plus className="size-4" aria-hidden />
                <span>
                  Dodaj<span className="max-sm:hidden"> u korpu</span>
                </span>
                <span className="sr-only">: {product.name}, {variant.label}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
