import { bundleValue, findProduct, findVariant, type CartItem } from "@/lib/pricing";
import type { Bundle, Catalog, Product } from "@/lib/types";

export type Suggestion =
  | { kind: "product"; product: Product; variantId: string; price: number; reason: string }
  | { kind: "bundle"; bundle: Bundle; price: number; savings: number; reason: string };

/**
 * Rule-based cart recommendations (transparent, no fake "people also bought"):
 *  1. Items that close the free-delivery gap (smallest pack that reaches it).
 *  2. Items that pair with what is already in the cart (curated `pairsWith`).
 *  3. Bestsellers as a fallback.
 */
export function cartSuggestions(
  catalog: Catalog,
  items: CartItem[],
  remainingForFree: number,
  limit = 3,
): Suggestion[] {
  const inCart = new Set(items.map((i) => i.id));
  const available = catalog.products.filter((p) => p.availability !== "out_of_stock" && !inCart.has(p.id));
  const out: Suggestion[] = [];
  const used = new Set<string>();

  const push = (p: Product, reason: string, variantId?: string) => {
    if (used.has(p.id) || out.length >= limit) return;
    const v = findVariant(p, variantId) ?? p.variants[0];
    used.add(p.id);
    out.push({ kind: "product", product: p, variantId: v.id, price: v.price, reason });
  };

  if (remainingForFree > 0 && items.length > 0) {
    // Cheapest single pack that closes the gap.
    const closers = available
      .flatMap((p) => p.variants.map((v) => ({ p, v })))
      .filter(({ v }) => v.price >= remainingForFree)
      .sort((a, b) => a.v.price - b.v.price);
    if (closers[0]) push(closers[0].p, "Dostava gratis uz ovaj proizvod", closers[0].v.id);
  }

  const pairIds = items
    .flatMap((i) => (i.type === "product" ? (findProduct(catalog, i.id)?.pairsWith ?? []) : []))
    .filter((id) => !inCart.has(id));
  for (const id of pairIds) {
    const p = available.find((x) => x.id === id);
    if (p) push(p, "Odlično ide uz vašu korpu");
  }

  if (!items.some((i) => i.type === "bundle") && out.length < limit) {
    const b = catalog.bundles
      .filter((x) => x.availability !== "out_of_stock" && !inCart.has(x.id))
      .sort((a, z) => a.rank - z.rank)[0];
    if (b) {
      const { savings } = bundleValue(catalog, b);
      out.push({ kind: "bundle", bundle: b, price: b.price, savings, reason: "Uštedite uz paket" });
    }
  }

  for (const p of [...available].sort((a, b) => a.rank - b.rank)) push(p, "Najprodavanije");
  return out.slice(0, limit);
}

export function relatedProducts(catalog: Catalog, p: Product, limit = 4): Product[] {
  const avail = catalog.products.filter((x) => x.id !== p.id && x.availability !== "out_of_stock");
  const paired = p.pairsWith.map((id) => avail.find((x) => x.id === id)).filter((x): x is Product => !!x);
  const sameCat = avail.filter((x) => x.category === p.category && !p.pairsWith.includes(x.id));
  const rest = avail.filter((x) => !paired.includes(x) && !sameCat.includes(x)).sort((a, b) => a.rank - b.rank);
  return [...paired, ...sameCat, ...rest].slice(0, limit);
}
