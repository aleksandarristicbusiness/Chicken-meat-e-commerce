import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { bundles, categories, products } from "@/data/catalog";
import { getOverrides } from "@/lib/db";
import type { Catalog } from "@/lib/types";

export const CATALOG_TAG = "catalog";

async function build(): Promise<Catalog> {
  const o = await getOverrides();
  return {
    categories,
    products: products.map((p) => {
      const ov = o.products[p.id];
      if (!ov) return p;
      return {
        ...p,
        availability: ov.availability ?? p.availability,
        bestseller: ov.bestseller ?? p.bestseller,
        variants: p.variants.map((v) => {
          const vo = ov.variants?.[v.id];
          if (!vo) return v;
          const price = vo.price ?? v.price;
          const compareAt = vo.compareAtPrice === null ? undefined : (vo.compareAtPrice ?? v.compareAtPrice);
          return { ...v, price, compareAtPrice: compareAt && compareAt > price ? compareAt : undefined };
        }),
      };
    }),
    bundles: bundles.map((b) => {
      const ov = o.bundles[b.id];
      return ov ? { ...b, price: ov.price ?? b.price, availability: ov.availability ?? b.availability } : b;
    }),
  };
}

/** Cached catalog for rendering. Invalidated from /admin via updateTag(CATALOG_TAG). */
export async function getCatalog(): Promise<Catalog> {
  "use cache";
  cacheLife("max");
  cacheTag(CATALOG_TAG);
  return build();
}

/** Uncached catalog — used when pricing an order (never trust cached or client prices). */
export function getCatalogFresh(): Promise<Catalog> {
  return build();
}
