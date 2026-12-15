import "server-only";
import { brand } from "@/config/brand";
import type { Order } from "@/lib/db";
import { formatMoney } from "@/lib/format";

/**
 * Customer / staff notifications.
 * PLACEHOLDER: no e-mail or SMS service is connected. Plug in a provider
 * (e.g. transactional e-mail + local SMS gateway) here; callers don't change.
 */
export async function notifyOrderPlaced(order: Order) {
  console.info(
    `[notify] ${brand.name} porudžbina ${order.number} · ${formatMoney(order.total)} · ${order.customer.name} ${order.customer.phone}` +
      (order.test ? " · TEST" : ""),
  );
}

export async function notifyStatusChange(order: Order) {
  console.info(`[notify] ${order.number} → ${order.status}`);
}
