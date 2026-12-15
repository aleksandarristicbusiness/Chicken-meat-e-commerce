/**
 * Analytics hook-point. Pushes GA4-style ecommerce events to `window.dataLayer`
 * if a tag manager is installed (none is bundled — add GTM / Plausible / etc.
 * together with a cookie-consent banner before enabling).
 */
type EventName =
  | "add_to_cart"
  | "remove_from_cart"
  | "view_cart"
  | "begin_checkout"
  | "add_payment_info"
  | "purchase"
  | "view_item"
  | "search";

export function track(event: EventName, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  const w = window as unknown as { dataLayer?: unknown[] };
  w.dataLayer?.push({ event, ...params });
}
