import "server-only";
import { randomBytes, randomUUID } from "node:crypto";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { brand } from "@/config/brand";
import type { BundleOverride, ProductOverride } from "@/lib/types";

/**
 * Repository API for orders and admin overrides. The rest of the app only uses the exported functions.
 * Backend: Cloudflare D1 when running on Workers (binding "DB"), otherwise a local JSON file (db-json.ts).
 */

export const ORDER_STATUSES = [
  "nova",
  "ceka-placanje",
  "potvrdjena",
  "u-pripremi",
  "na-putu",
  "isporucena",
  "otkazana",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const STATUS_LABEL: Record<OrderStatus, string> = {
  nova: "Nova",
  "ceka-placanje": "Čeka plaćanje",
  potvrdjena: "Potvrđena",
  "u-pripremi": "U pripremi",
  "na-putu": "Na putu",
  isporucena: "Isporučena",
  otkazana: "Otkazana",
};

export type PaymentMethod = "cod" | "card";
export type PaymentStatus = "pouzecem" | "na-cekanju" | "placeno" | "odbijeno";

export type OrderLine = {
  type: "product" | "bundle";
  id: string;
  variantId?: string;
  name: string;
  variantLabel: string;
  qty: number;
  unitPrice: number;
  lineTotal: number;
};

export type Order = {
  id: string;
  /** Unguessable token used in customer-facing URLs. */
  token: string;
  number: string;
  createdAt: string;
  test: boolean;
  status: OrderStatus;
  payment: { method: PaymentMethod; status: PaymentStatus; provider: string; reference?: string };
  customer: {
    name: string;
    phone: string;
    email: string;
    address: string;
    city: string;
    postal: string;
    note?: string;
  };
  delivery: { zoneId: string; zoneLabel: string; date: string; slotId: string; slotLabel: string };
  lines: OrderLine[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  history: { at: string; status: OrderStatus; note?: string }[];
};

type Overrides = { products: Record<string, ProductOverride>; bundles: Record<string, BundleOverride> };

export interface Store {
  getOverrides(): Promise<Overrides>;
  setOverride(kind: "product" | "bundle", id: string, o: ProductOverride | BundleOverride): Promise<void>;
  insertOrder(make: (seq: number) => Order): Promise<Order>;
  getOrder(by: "id" | "token", value: string): Promise<Order | undefined>;
  listOrders(): Promise<Order[]>;
  updateOrder(id: string, patch: (o: Order) => void): Promise<Order | undefined>;
}

/** Worker bindings, or undefined outside Cloudflare (local Node server, next build / prerender). */
function cloudflareEnv(): Record<string, unknown> | undefined {
  try {
    return getCloudflareContext().env as unknown as Record<string, unknown>;
  } catch {
    return undefined;
  }
}

let localStore: Promise<Store> | undefined;

async function store(): Promise<Store> {
  const env = cloudflareEnv();
  if (env) {
    if (!env.DB) throw new Error('Cloudflare D1 binding "DB" nije podešen (wrangler.jsonc).');
    const { d1Store } = await import("@/lib/db-d1");
    return d1Store(env.DB as import("@/lib/db-d1").D1Database);
  }
  localStore ??= import("@/lib/db-json").then((m) => m.jsonStore);
  return localStore;
}

export async function getOverrides(): Promise<Overrides> {
  return (await store()).getOverrides();
}

export async function setProductOverride(id: string, o: ProductOverride) {
  await (await store()).setOverride("product", id, o);
}

export async function setBundleOverride(id: string, o: BundleOverride) {
  await (await store()).setOverride("bundle", id, o);
}

export async function createOrder(
  data: Omit<Order, "id" | "token" | "number" | "createdAt" | "history">,
): Promise<Order> {
  return (await store()).insertOrder((seq) => {
    const now = new Date();
    return {
      ...data,
      id: randomUUID(),
      token: randomBytes(18).toString("base64url"),
      number: `${brand.orderPrefix}-${now.getFullYear()}-${String(seq).padStart(6, "0")}`,
      createdAt: now.toISOString(),
      history: [{ at: now.toISOString(), status: data.status }],
    };
  });
}

export async function getOrderByToken(token: string) {
  return (await store()).getOrder("token", token);
}

export async function getOrderById(id: string) {
  return (await store()).getOrder("id", id);
}

export async function listOrders() {
  const orders = await (await store()).listOrders();
  return [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function updateOrder(id: string, patch: (o: Order) => void): Promise<Order | undefined> {
  return (await store()).updateOrder(id, patch);
}

export function setOrderStatus(id: string, status: OrderStatus, note?: string) {
  return updateOrder(id, (o) => {
    o.status = status;
    o.history.push({ at: new Date().toISOString(), status, note });
  });
}