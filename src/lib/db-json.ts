import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { Order, Store } from "@/lib/db";
import type { BundleOverride, ProductOverride } from "@/lib/types";

/** Local/self-hosted backend: one JSON file on disk. Not usable on Cloudflare Workers (no persistent disk). */

type DB = {
  seq: number;
  orders: Order[];
  productOverrides: Record<string, ProductOverride>;
  bundleOverrides: Record<string, BundleOverride>;
};

const DATA_DIR = process.env.DATA_DIR ?? path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");
const EMPTY: DB = { seq: 0, orders: [], productOverrides: {}, bundleOverrides: {} };

let queue: Promise<unknown> = Promise.resolve();

async function read(): Promise<DB> {
  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    return { ...EMPTY, ...(JSON.parse(raw) as Partial<DB>) };
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return structuredClone(EMPTY);
    throw e;
  }
}

async function write(db: DB) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = `${DB_FILE}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(db, null, 2), "utf8");
  await fs.rename(tmp, DB_FILE);
}

/** Serialises read-modify-write cycles within this process. */
function mutate<T>(fn: (db: DB) => T | Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    const db = await read();
    const result = await fn(db);
    await write(db);
    return result;
  });
  queue = run.catch(() => undefined);
  return run;
}

export const jsonStore: Store = {
  async getOverrides() {
    const db = await read();
    return { products: db.productOverrides, bundles: db.bundleOverrides };
  },
  async setOverride(kind, id, o) {
    await mutate((db) => {
      if (kind === "product") db.productOverrides[id] = o as ProductOverride;
      else db.bundleOverrides[id] = o as BundleOverride;
    });
  },
  insertOrder(make) {
    return mutate((db) => {
      db.seq += 1;
      const order = make(db.seq);
      db.orders.push(order);
      return order;
    });
  },
  async getOrder(by, value) {
    const db = await read();
    return db.orders.find((o) => o[by] === value);
  },
  async listOrders() {
    return (await read()).orders;
  },
  updateOrder(id, patch) {
    return mutate((db) => {
      const o = db.orders.find((x) => x.id === id);
      if (o) patch(o);
      return o;
    });
  },
};
