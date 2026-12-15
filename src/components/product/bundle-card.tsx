"use client";

import Image from "next/image";
import Link from "next/link";
import { Check, Plus } from "lucide-react";
import { useCatalog } from "@/components/providers/catalog-context";
import { useAddToCart } from "@/components/cart/use-add";
import { ImageNote } from "@/components/ui/atoms";
import { useCartItems } from "@/lib/cart-store";
import { formatKg, formatMoney, portionsLabel } from "@/lib/format";
import { bundleContents, bundleValue, pricePerKg } from "@/lib/pricing";
import type { Bundle } from "@/lib/types";

export function BundleCard({ bundle, featured = false }: { bundle: Bundle; featured?: boolean }) {
  const catalog = useCatalog();
  const add = useAddToCart();
  const items = useCartItems();
  const value = bundleValue(catalog, bundle);
  const contents = bundleContents(catalog, bundle);
  const inCart = items.find((i) => i.type === "bundle" && i.id === bundle.id)?.qty ?? 0;
  const soldOut = bundle.availability === "out_of_stock";
  const href = `/proizvod/${bundle.slug}`;

  return (
    <article
      className={`group relative flex flex-col overflow-hidden rounded-[var(--radius-card)] ${
        featured ? "bg-ink text-bone shadow-[var(--shadow-float)]" : "card"
      }`}
    >
      <Link href={href} className="relative block aspect-[16/10] overflow-hidden bg-cream" tabIndex={-1} aria-hidden>
        <Image
          src={bundle.image.src}
          alt=""
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 90vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        <ImageNote note={bundle.image.note} />
        {value.savings > 0 ? (
          <span className="absolute top-3 right-3 rounded-full bg-paprika px-3 py-1.5 text-xs font-extrabold text-white shadow-lg">
            Ušteda {formatMoney(value.savings)}
          </span>
        ) : null}
        {featured ? (
          <span className="absolute top-3 left-3 rounded-full bg-bone px-3 py-1.5 text-[11px] font-extrabold tracking-wider text-ink uppercase">
            Naša preporuka
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <div>
          <p className={`eyebrow ${featured ? "text-paprika-soft" : "text-paprika"}`}>{bundle.audience}</p>
          <h3 className="mt-1.5 text-xl font-extrabold">
            <Link href={href} className="hover:underline">
              {bundle.name}
            </Link>
          </h3>
          <p className={`ticket mt-1 text-xs ${featured ? "text-bone/70" : "text-muted"}`}>
            {formatKg(value.grams)} · ≈ {portionsLabel(bundle.portions)} · {formatMoney(pricePerKg(bundle.price, value.grams))}/kg
          </p>
        </div>

        <ul className={`space-y-1.5 text-sm ${featured ? "text-bone/85" : "text-ink-3"}`}>
          {contents.map((c) => (
            <li key={`${c.product.id}-${c.variant.id}`} className="flex items-start gap-2">
              <Check className={`mt-0.5 size-4 shrink-0 ${featured ? "text-paprika-soft" : "text-herb"}`} aria-hidden />
              <span>
                {c.qty > 1 ? `${c.qty} × ` : ""}
                {c.product.name} <span className={featured ? "text-bone/60" : "text-muted"}>· {c.variant.label}</span>
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-auto">
          <div className={`perforation mb-4 ${featured ? "opacity-30" : ""}`} />
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="num text-2xl font-extrabold">{formatMoney(bundle.price)}</p>
              {value.savings > 0 ? (
                <p className={`text-xs ${featured ? "text-bone/70" : "text-muted"}`}>
                  Pojedinačno: <s className="num">{formatMoney(value.total)}</s>
                </p>
              ) : null}
            </div>
            <button
              type="button"
              disabled={soldOut}
              className={`btn ml-auto min-h-11 shrink-0 px-4 ${featured ? "btn-primary" : "btn-dark"}`}
              onClick={() =>
                add({ type: "bundle", id: bundle.id }, 1, { name: bundle.name, price: bundle.price }, { openDrawer: true })
              }
            >
              {soldOut ? (
                "Trenutno nema"
              ) : (
                <>
                  <Plus className="size-4" aria-hidden />
                  {inCart > 0 ? `U korpi (${inCart})` : "Dodaj paket"}
                  <span className="sr-only">: {bundle.name}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
