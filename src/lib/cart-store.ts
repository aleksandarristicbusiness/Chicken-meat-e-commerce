"use client";

import { useSyncExternalStore } from "react";
import { cartKey, MAX_QTY, type CartItem } from "@/lib/pricing";

/**
 * Client cart store (localStorage). Prices are NEVER stored here — the cart holds
 * only ids + quantities and is re-priced from the catalog on every render and
 * again on the server when the order is placed.
 */
const KEY = "fc-cart-v1";
const EMPTY: CartItem[] = [];

let items: CartItem[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function isItem(x: unknown): x is CartItem {
  const i = x as CartItem;
  return (
    !!i &&
    (i.type === "product" || i.type === "bundle") &&
    typeof i.id === "string" &&
    Number.isInteger(i.qty) &&
    i.qty > 0
  );
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    if (Array.isArray(parsed)) items = parsed.filter(isItem).map((i) => ({ ...i, qty: Math.min(i.qty, MAX_QTY) }));
  } catch {
    items = EMPTY;
  }
}

function emit(next: CartItem[]) {
  items = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage full / private mode — cart still works for this tab */
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    loaded = false;
    load();
    listeners.forEach((fn) => fn());
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot() {
  load();
  return items;
}

export function useCartItems(): CartItem[] {
  return useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);
}

/** True after hydration — lets UI avoid flashing an "empty cart" state on first paint. */
export function useCartReady(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

export const cart = {
  get: () => getSnapshot(),
  add(item: Omit<CartItem, "qty">, qty = 1) {
    load();
    const key = cartKey(item);
    const existing = items.find((i) => cartKey(i) === key);
    emit(
      existing
        ? items.map((i) => (cartKey(i) === key ? { ...i, qty: Math.min(MAX_QTY, i.qty + qty) } : i))
        : [...items, { ...item, qty: Math.min(MAX_QTY, qty) }],
    );
  },
  setQty(key: string, qty: number) {
    load();
    emit(
      qty <= 0
        ? items.filter((i) => cartKey(i) !== key)
        : items.map((i) => (cartKey(i) === key ? { ...i, qty: Math.min(MAX_QTY, qty) } : i)),
    );
  },
  remove(key: string) {
    load();
    emit(items.filter((i) => cartKey(i) !== key));
  },
  replace(next: CartItem[]) {
    emit(next.filter(isItem));
  },
  clear() {
    emit(EMPTY);
  },
};

/* ───────────── Cart UI state (drawer + "added" notice) ───────────── */

export type Notice = { id: number; title: string; detail: string };
type UiState = { open: boolean; notice: Notice | null; bump: number };

let ui: UiState = { open: false, notice: null, bump: 0 };
const uiListeners = new Set<() => void>();
const SERVER_UI: UiState = ui;
let noticeTimer: ReturnType<typeof setTimeout> | undefined;

function setUi(patch: Partial<UiState>) {
  ui = { ...ui, ...patch };
  uiListeners.forEach((l) => l());
}

export function useCartUi(): UiState {
  return useSyncExternalStore(
    (l) => {
      uiListeners.add(l);
      return () => uiListeners.delete(l);
    },
    () => ui,
    () => SERVER_UI,
  );
}

export const cartUi = {
  open: () => setUi({ open: true, notice: null }),
  close: () => setUi({ open: false }),
  notify(title: string, detail: string) {
    clearTimeout(noticeTimer);
    setUi({ notice: { id: Date.now(), title, detail }, bump: ui.bump + 1 });
    noticeTimer = setTimeout(() => setUi({ notice: null }), 4000);
  },
  dismiss: () => setUi({ notice: null }),
};
