"use client";

import { useMemo } from "react";
import { useCatalog } from "@/components/providers/catalog-context";
import { useCartItems } from "@/lib/cart-store";
import { computeCart } from "@/lib/pricing";

/** Cart priced against the live catalog (admin prices). */
export function useCart() {
  const catalog = useCatalog();
  const items = useCartItems();
  const totals = useMemo(() => computeCart(catalog, items), [catalog, items]);
  return { catalog, items, ...totals };
}
