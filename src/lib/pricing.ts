import { market, type DeliveryZone } from "@/config/store";
import type { Bundle, Catalog, Product, Variant } from "@/lib/types";

export type CartItem = {
  type: "product" | "bundle";
  id: string;
  variantId?: string;
  qty: number;
};

export const MAX_QTY = 20;

export function cartKey(i: Pick<CartItem, "type" | "id" | "variantId">) {
  return `${i.type}:${i.id}:${i.variantId ?? ""}`;
}

export function pricePerKg(price: number, grams: number) {
  return Math.round((price / grams) * 1000);
}

export function findProduct(catalog: Catalog, id: string) {
  return catalog.products.find((p) => p.id === id);
}
export function findBundle(catalog: Catalog, id: string) {
  return catalog.bundles.find((b) => b.id === id);
}
export function findVariant(p: Product, variantId?: string): Variant | undefined {
  return p.variants.find((v) => v.id === (variantId ?? p.defaultVariant));
}

/** Sum of the regular prices of a bundle's contents — savings are always computed, never typed in. */
export function bundleValue(catalog: Catalog, b: Bundle) {
  let total = 0;
  let grams = 0;
  for (const it of b.items) {
    const p = findProduct(catalog, it.productId);
    const v = p && findVariant(p, it.variantId);
    if (!p || !v) continue;
    total += v.price * it.qty;
    grams += v.grams * it.qty;
  }
  return { total, grams, savings: Math.max(0, total - b.price) };
}

export function bundleContents(catalog: Catalog, b: Bundle) {
  return b.items
    .map((it) => {
      const p = findProduct(catalog, it.productId);
      const v = p && findVariant(p, it.variantId);
      return p && v ? { product: p, variant: v, qty: it.qty } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);
}

export type PricedLine = {
  key: string;
  item: CartItem;
  name: string;
  variantLabel: string;
  image: string;
  href: string;
  unitPrice: number;
  compareAt?: number;
  lineTotal: number;
  grams: number;
  available: boolean;
};

export type CartTotals = {
  lines: PricedLine[];
  itemCount: number;
  subtotal: number;
  /** Free-delivery threshold for the zone (or market default), null when disabled. */
  freeThreshold: number | null;
  remainingForFree: number;
  deliveryFee: number | null;
  total: number;
  minOrder: number;
  belowMinimum: boolean;
  unavailable: PricedLine[];
};

export function priceLine(catalog: Catalog, item: CartItem): PricedLine | null {
  if (item.type === "product") {
    const p = findProduct(catalog, item.id);
    const v = p && findVariant(p, item.variantId);
    if (!p || !v) return null;
    return {
      key: cartKey(item),
      item,
      name: p.name,
      variantLabel: v.approxWeight ? `${v.label} (≈ ${(v.grams / 1000).toString().replace(".", ",")} kg)` : v.label,
      image: p.images[0].src,
      href: `/proizvod/${p.slug}`,
      unitPrice: v.price,
      compareAt: v.compareAtPrice,
      lineTotal: v.price * item.qty,
      grams: v.grams * item.qty,
      available: p.availability !== "out_of_stock",
    };
  }
  const b = findBundle(catalog, item.id);
  if (!b) return null;
  const value = bundleValue(catalog, b);
  return {
    key: cartKey(item),
    item,
    name: b.name,
    variantLabel: `Paket · ${(value.grams / 1000).toString().replace(".", ",")} kg`,
    image: b.image.src,
    href: `/proizvod/${b.slug}`,
    unitPrice: b.price,
    compareAt: value.savings > 0 ? value.total : undefined,
    lineTotal: b.price * item.qty,
    grams: value.grams * item.qty,
    available: b.availability !== "out_of_stock",
  };
}

export function computeCart(
  catalog: Catalog,
  items: CartItem[],
  zone?: DeliveryZone,
): CartTotals {
  const lines = items
    .map((i) => priceLine(catalog, i))
    .filter((l): l is PricedLine => l !== null);
  const valid = lines.filter((l) => l.available);
  const subtotal = valid.reduce((s, l) => s + l.lineTotal, 0);
  const freeThreshold = market.freeDelivery.enabled
    ? (zone ? zone.freeFrom : market.freeDelivery.threshold)
    : null;
  const remainingForFree = freeThreshold === null ? 0 : Math.max(0, freeThreshold - subtotal);
  const deliveryFee = zone
    ? freeThreshold !== null && subtotal >= freeThreshold
      ? 0
      : zone.fee
    : freeThreshold !== null && subtotal >= freeThreshold
      ? 0
      : null;
  return {
    lines,
    itemCount: valid.reduce((s, l) => s + l.item.qty, 0),
    subtotal,
    freeThreshold,
    remainingForFree,
    deliveryFee,
    total: subtotal + (deliveryFee ?? 0),
    minOrder: market.minOrder,
    belowMinimum: subtotal < market.minOrder,
    unavailable: lines.filter((l) => !l.available),
  };
}
