import "server-only";
import type { Order, Store } from "@/lib/db";
import type { BundleOverride, ProductOverride } from "@/lib/types";

/** Cloudflare D1 backend (binding "DB" in wrangler.jsonc). Tables are created on first use. */

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T>(): Promise<T | null>;
  all<T>(): Promise<{ results: T[] }>;
  run(): Promise<{ meta: { changes: number } }>;
}
export interface D1Database {
  prepare(sql: string): D1PreparedStatement;
  batch(statements: D1PreparedStatement[]): Promise<unknown[]>;
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, token TEXT NOT NULL UNIQUE, created_at TEXT NOT NULL, data TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS overrides (kind TEXT NOT NULL, id TEXT NOT NULL, data TEXT NOT NULL, PRIMARY KEY (kind, id))`,
  `CREATE TABLE IF NOT EXISTS counters (name TEXT PRIMARY KEY, value INTEGER NOT NULL)`,
];

let ready: Promise<unknown> | undefined;

function init(db: D1Database) {
  ready ??= db.batch(SCHEMA.map((s) => db.prepare(s))).catch((e) => {
    ready = undefined;
    throw e;
  });
  return ready;
}

export function d1Store(db: D1Database): Store {
  const conn = async () => {
    await init(db);
    return db;
  };

  return {
    async getOverrides() {
      const { results } = await (await conn())
        .prepare("SELECT kind, id, data FROM overrides")
        .all<{ kind: string; id: string; data: string }>();
      const products: Record<string, ProductOverride> = {};
      const bundles: Record<string, BundleOverride> = {};
      for (const r of results) {
        if (r.kind === "product") products[r.id] = JSON.parse(r.data);
        else bundles[r.id] = JSON.parse(r.data);
      }
      return { products, bundles };
    },

    async setOverride(kind, id, o) {
      await (await conn())
        .prepare(
          "INSERT INTO overrides (kind, id, data) VALUES (?1, ?2, ?3) ON CONFLICT (kind, id) DO UPDATE SET data = excluded.data",
        )
        .bind(kind, id, JSON.stringify(o))
        .run();
    },

    async insertOrder(make) {
      const d = await conn();
      const row = await d
        .prepare(
          "INSERT INTO counters (name, value) VALUES ('order', 1) ON CONFLICT (name) DO UPDATE SET value = value + 1 RETURNING value",
        )
        .first<{ value: number }>();
      if (!row) throw new Error("Brojač porudžbina nije dostupan.");
      const order = make(row.value);
      await d
        .prepare("INSERT INTO orders (id, token, created_at, data) VALUES (?1, ?2, ?3, ?4)")
        .bind(order.id, order.token, order.createdAt, JSON.stringify(order))
        .run();
      return order;
    },

    async getOrder(by, value) {
      const sql = by === "id" ? "SELECT data FROM orders WHERE id = ?1" : "SELECT data FROM orders WHERE token = ?1";
      const r = await (await conn()).prepare(sql).bind(value).first<{ data: string }>();
      return r ? (JSON.parse(r.data) as Order) : undefined;
    },

    async listOrders() {
      const { results } = await (await conn())
        .prepare("SELECT data FROM orders ORDER BY created_at DESC")
        .all<{ data: string }>();
      return results.map((r) => JSON.parse(r.data) as Order);
    },

    // Optimistic concurrency: the write only succeeds if the row is unchanged since it was read.
    async updateOrder(id, patch) {
      const d = await conn();
      for (let attempt = 0; attempt < 5; attempt++) {
        const r = await d.prepare("SELECT data FROM orders WHERE id = ?1").bind(id).first<{ data: string }>();
        if (!r) return undefined;
        const o = JSON.parse(r.data) as Order;
        patch(o);
        const res = await d
          .prepare("UPDATE orders SET data = ?1 WHERE id = ?2 AND data = ?3")
          .bind(JSON.stringify(o), id, r.data)
          .run();
        if (res.meta.changes === 1) return o;
      }
      throw new Error("Porudžbina je istovremeno menjana — pokušajte ponovo.");
    },
  };
}
