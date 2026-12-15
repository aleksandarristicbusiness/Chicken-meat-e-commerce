"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useTransition } from "react";
import { SearchX, X } from "lucide-react";
import { useCatalog } from "@/components/providers/catalog-context";
import { BundleCard } from "@/components/product/bundle-card";
import { ProductCard } from "@/components/product/product-card";
import { track } from "@/lib/analytics";
import { pricePerKg, findVariant } from "@/lib/pricing";
import type { Bundle, Cooking, Product } from "@/lib/types";
import { t } from "@/i18n/sr";

const SORTS = {
  popularno: "Najprodavanije",
  "cena-rast": "Cena: od najniže",
  "cena-pad": "Cena: od najviše",
  "cena-kg": "Cena po kg",
} as const;
type Sort = keyof typeof SORTS;

const CATS = [
  ["", "Sve"],
  ["sveze", t.categories.sveze],
  ["cela", t.categories.cela],
  ["rostilj", t.categories.rostilj],
  ["paketi", "Paketi"],
] as const;

export function normalize(s: string) {
  return s
    .toLowerCase()
    .replace(/đ/g, "dj")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function matches(text: string, q: string) {
  const hay = normalize(text);
  return normalize(q)
    .split(/\s+/)
    .filter(Boolean)
    .every((w) => hay.includes(w) || hay.includes(w.replace(/c$/, "")));
}

export function ShopBrowser() {
  const catalog = useCatalog();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();

  const q = params.get("q")?.trim() ?? "";
  const cat = params.get("kategorija") ?? "";
  const cookingRaw = params.get("priprema") ?? "";
  const cooking = useMemo(() => cookingRaw.split(",").filter(Boolean) as Cooking[], [cookingRaw]);
  const boneless = params.get("bez-kostiju") === "1";
  const sort = (params.get("sort") ?? "popularno") as Sort;

  const set = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    const qs = next.toString();
    startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  };

  const { products, bundles } = useMemo(() => {
    const basePrice = (p: Product) => findVariant(p)?.price ?? p.variants[0].price;
    const perKg = (p: Product) => {
      const v = findVariant(p) ?? p.variants[0];
      return pricePerKg(v.price, v.grams);
    };
    let ps: Product[] = cat === "paketi" ? [] : catalog.products;
    if (cat && cat !== "paketi") ps = ps.filter((p) => p.category === cat);
    if (cooking.length) ps = ps.filter((p) => cooking.some((c) => p.cooking.includes(c)));
    if (boneless) ps = ps.filter((p) => p.labels.includes("bez-kostiju"));
    if (q) ps = ps.filter((p) => matches(`${p.name} ${p.short} ${t.categories[p.category]} ${p.labels.map((l) => t.labels[l]).join(" ")}`, q));
    ps = [...ps].sort((a, b) => {
      if (a.availability === "out_of_stock" && b.availability !== "out_of_stock") return 1;
      if (b.availability === "out_of_stock" && a.availability !== "out_of_stock") return -1;
      if (sort === "cena-rast") return basePrice(a) - basePrice(b);
      if (sort === "cena-pad") return basePrice(b) - basePrice(a);
      if (sort === "cena-kg") return perKg(a) - perKg(b);
      return a.rank - b.rank;
    });

    let bs: Bundle[] = !cat || cat === "paketi" ? catalog.bundles : [];
    if (cooking.length || boneless) bs = cat === "paketi" ? bs : [];
    if (q) bs = bs.filter((b) => matches(`${b.name} ${b.short} ${b.audience} paket`, q));
    bs = [...bs].sort((a, b) => (sort === "cena-rast" ? a.price - b.price : sort === "cena-pad" ? b.price - a.price : a.rank - b.rank));
    return { products: ps, bundles: bs };
  }, [catalog, cat, cooking, boneless, q, sort]);

  const total = products.length + bundles.length;
  const filtered = !!(q || cat || cooking.length || boneless);

  useEffect(() => {
    if (q) track("search", { search_term: q, results: total });
  }, [q, total]);

  return (
    <div className={pending ? "opacity-70 transition-opacity" : "transition-opacity"}>
      <div className="sticky top-16 z-20 -mx-4 border-b border-line bg-bone/95 px-4 py-3 backdrop-blur sm:mx-0 sm:px-0 md:top-[4.5rem]">
        <div className="no-scrollbar flex gap-2 overflow-x-auto" role="group" aria-label="Kategorija">
          {CATS.map(([id, label]) => (
            <button key={id} type="button" className="chip shrink-0" aria-pressed={cat === id} onClick={() => set({ kategorija: id || null })}>
              {label}
            </button>
          ))}
        </div>
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto" role="group" aria-label="Priprema">
            {(Object.keys(t.cooking) as Cooking[]).map((c) => {
              const on = cooking.includes(c);
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={on}
                  className="chip min-h-8 shrink-0 px-3 text-xs"
                  onClick={() => set({ priprema: (on ? cooking.filter((x) => x !== c) : [...cooking, c]).join(",") || null })}
                >
                  {t.cooking[c]}
                </button>
              );
            })}
            <button type="button" aria-pressed={boneless} className="chip min-h-8 shrink-0 px-3 text-xs" onClick={() => set({ "bez-kostiju": boneless ? null : "1" })}>
              Bez kostiju
            </button>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <span className="text-muted max-sm:sr-only">Sortiraj</span>
            <select value={sort} onChange={(e) => set({ sort: e.target.value === "popularno" ? null : e.target.value })} className="field h-9 w-auto py-0 pr-8 text-sm">
              {(Object.keys(SORTS) as Sort[]).map((s) => (
                <option key={s} value={s}>
                  {SORTS[s]}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 text-sm" aria-live="polite">
        <span className="text-muted">
          {total} {total % 10 === 1 && total % 100 !== 11 ? "proizvod" : "proizvoda"}
          {q ? (
            <>
              {" "}
              za „<strong className="text-ink">{q}</strong>”
            </>
          ) : null}
        </span>
        {filtered ? (
          <button type="button" onClick={() => router.replace(pathname, { scroll: false })} className="inline-flex items-center gap-1 rounded-full bg-cream px-2.5 py-1 text-xs font-semibold hover:bg-sand">
            <X className="size-3" aria-hidden /> Poništi filtere
          </button>
        ) : null}
      </div>

      {total === 0 ? (
        <div className="mt-8 rounded-[var(--radius-card)] bg-white p-10 text-center ring-1 ring-line">
          <SearchX className="mx-auto size-8 text-muted" aria-hidden />
          <p className="mt-3 text-lg font-bold">Nema rezultata</p>
          <p className="mt-1 text-muted">Pokušajte sa drugim pojmom, npr. „file”, „batak” ili „paket”.</p>
          <div className="mt-5 flex justify-center gap-3">
            <button type="button" className="btn btn-dark" onClick={() => router.replace(pathname)}>
              Prikaži sve proizvode
            </button>
            <Link href="/paketi" className="btn btn-outline">
              Paketi
            </Link>
          </div>
        </div>
      ) : null}

      {products.length ? (
        <div className="mt-5 grid gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((p, i) => (
            <ProductCard key={p.id} product={p} eager={i < 2} />
          ))}
        </div>
      ) : null}

      {bundles.length ? (
        <section className="mt-12" aria-labelledby="shop-bundles">
          <h2 id="shop-bundles" className="display text-3xl">
            Paketi <span className="accent normal-case">sa uštedom</span>
          </h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {bundles.map((b) => (
              <BundleCard key={b.id} bundle={b} featured={b.id === "porodicni-paket"} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
