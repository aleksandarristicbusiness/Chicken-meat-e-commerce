"use client";

import { useCallback } from "react";
import { useCatalog } from "@/components/providers/catalog-context";
import { track } from "@/lib/analytics";
import { cart, cartUi } from "@/lib/cart-store";
import { formatMoney } from "@/lib/format";
import { computeCart, type CartItem } from "@/lib/pricing";

/** Adds to cart and gives immediate, informative feedback (free-delivery progress). */
export function useAddToCart() {
  const catalog = useCatalog();
  return useCallback(
    (
      item: Omit<CartItem, "qty">,
      qty: number,
      info: { name: string; variantLabel?: string; price: number },
      opts: { openDrawer?: boolean } = {},
    ) => {
      cart.add(item, qty);
      track("add_to_cart", {
        currency: "RSD",
        value: info.price * qty,
        items: [{ item_id: item.id, item_name: info.name, item_variant: item.variantId, price: info.price, quantity: qty }],
      });
      if (opts.openDrawer) {
        cartUi.open();
        return;
      }
      const totals = computeCart(catalog, cart.get());
      const detail =
        totals.freeThreshold === null
          ? `Ukupno u korpi: ${formatMoney(totals.subtotal)}`
          : totals.remainingForFree > 0
            ? `Još ${formatMoney(totals.remainingForFree)} do besplatne dostave`
            : "Ostvarili ste besplatnu dostavu";
      cartUi.notify(`${qty > 1 ? `${qty} × ` : ""}${info.name}${info.variantLabel ? ` · ${info.variantLabel}` : ""}`, detail);
    },
    [catalog],
  );
}
