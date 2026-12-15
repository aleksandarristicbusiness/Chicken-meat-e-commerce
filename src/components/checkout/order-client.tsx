"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { RotateCcw } from "lucide-react";
import { market } from "@/config/store";
import { track } from "@/lib/analytics";
import { cart } from "@/lib/cart-store";
import type { CartItem } from "@/lib/pricing";

type Purchase = { number: string; value: number; payment: string };

/** Empties the cart once per order and reports the purchase once (not on later visits to the same link). */
export function ClearCart({ token, purchase }: { token: string; purchase?: Purchase }) {
  const number = purchase?.number;
  const value = purchase?.value;
  const payment = purchase?.payment;
  useEffect(() => {
    try {
      const cleared = `fc-cleared-${token}`;
      if (!localStorage.getItem(cleared)) {
        localStorage.setItem(cleared, "1");
        cart.clear();
      }
      const tracked = `fc-purchase-${token}`;
      if (number && !localStorage.getItem(tracked)) {
        localStorage.setItem(tracked, "1");
        track("purchase", { transaction_id: number, value, currency: market.currency, payment_type: payment });
      }
    } catch {
      // storage unavailable (private mode) — nothing to deduplicate against
    }
  }, [token, number, value, payment]);
  return null;
}

export function ReorderButton({ items }: { items: CartItem[] }) {
  const router = useRouter();
  return (
    <button
      type="button"
      className="btn btn-outline w-full sm:w-auto"
      onClick={() => {
        for (const i of items) cart.add({ type: i.type, id: i.id, variantId: i.variantId }, i.qty);
        router.push("/korpa");
      }}
    >
      <RotateCcw className="size-4" aria-hidden /> Poruči ponovo isto
    </button>
  );
}
