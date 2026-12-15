"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Plus } from "lucide-react";
import { useCatalog } from "@/components/providers/catalog-context";
import { useAddToCart } from "@/components/cart/use-add";
import { Price } from "@/components/ui/atoms";
import { portionsLabel } from "@/lib/format";

/** Floating "butcher ticket" — one-tap purchase of the #1 product straight from the hero. */
export function HeroBuyBox({ productId }: { productId: string }) {
  const catalog = useCatalog();
  const product = catalog.products.find((p) => p.id === productId);
  const [variantId, setVariantId] = useState(product?.defaultVariant ?? "");
  const add = useAddToCart();
  if (!product || product.availability === "out_of_stock") return null;
  const v = product.variants.find((x) => x.id === variantId) ?? product.variants[0];

  return (
    <div className="perforation w-[min(22rem,100%)] rounded-2xl bg-bone p-4 text-ink shadow-[var(--shadow-float)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow text-paprika">Najprodavanije #1</p>
          <Link href={`/proizvod/${product.slug}`} className="text-lg font-extrabold hover:underline">
            {product.name}
          </Link>
        </div>
        <Link href={`/proizvod/${product.slug}`} className="grid size-9 place-items-center rounded-full bg-cream hover:bg-sand" aria-label={`Detalji: ${product.name}`}>
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
      <div role="radiogroup" aria-label="Pakovanje" className="mt-3 flex flex-wrap gap-1.5">
        {product.variants.map((x) => (
          <button key={x.id} type="button" role="radio" aria-checked={x.id === v.id} onClick={() => setVariantId(x.id)} className="chip min-h-9 px-3 text-sm">
            {x.label}
          </button>
        ))}
      </div>
      <div className="mt-3 flex items-end justify-between gap-3 border-t border-dashed border-line pt-3">
        <div>
          <Price price={v.price} compareAt={v.compareAtPrice} grams={v.grams} approx={v.approxWeight} />
          <p className="text-xs text-muted">≈ {portionsLabel(v.portions)}</p>
        </div>
        <button
          type="button"
          className="btn btn-primary min-h-11 px-4"
          onClick={() => add({ type: "product", id: product.id, variantId: v.id }, 1, { name: product.name, variantLabel: v.label, price: v.price }, { openDrawer: true })}
        >
          <Plus className="size-4" aria-hidden /> Dodaj
          <span className="sr-only">: {product.name}, {v.label}</span>
        </button>
      </div>
    </div>
  );
}
