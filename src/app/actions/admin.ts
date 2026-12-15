"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { products, bundles } from "@/data/catalog";
import { checkPassword, createSession, destroySession, isAdmin } from "@/lib/auth";
import { CATALOG_TAG } from "@/lib/catalog";
import { ORDER_STATUSES, setBundleOverride, setOrderStatus, setProductOverride } from "@/lib/db";
import { notifyStatusChange } from "@/lib/notify";
import type { ProductOverride } from "@/lib/types";

export type LoginState = { error?: string } | null;

export async function adminLogin(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const pw = String(formData.get("password") ?? "");
  if (!checkPassword(pw)) {
    await new Promise((r) => setTimeout(r, 600));
    return { error: "Pogrešna lozinka." };
  }
  await createSession();
  redirect("/admin");
}

export async function adminLogout() {
  await destroySession();
  redirect("/admin");
}

async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin");
}

export async function setStatus(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = z.enum(ORDER_STATUSES).parse(formData.get("status"));
  const note = String(formData.get("note") ?? "").trim().slice(0, 300) || undefined;
  const updated = await setOrderStatus(id, status, note);
  if (updated) await notifyStatusChange(updated);
  redirect(`/admin/porudzbine/${id}?sacuvano=1`);
}

const availability = z.enum(["in_stock", "limited", "out_of_stock"]);
const price = z.coerce.number().int().min(1).max(1_000_000);

export async function saveProduct(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const p = products.find((x) => x.id === id);
  if (!p) redirect("/admin/proizvodi?greska=1");

  const variants: NonNullable<ProductOverride["variants"]> = {};
  for (const v of p.variants) {
    const pr = price.safeParse(formData.get(`price:${v.id}`));
    const rawCmp = String(formData.get(`compare:${v.id}`) ?? "").trim();
    const cmp = rawCmp === "" ? null : price.safeParse(rawCmp);
    if (!pr.success || (cmp && !cmp.success)) redirect(`/admin/proizvodi?greska=${id}#${id}`);
    variants[v.id] = { price: pr.data, compareAtPrice: cmp ? cmp.data! : null };
  }
  await setProductOverride(id, {
    variants,
    availability: availability.parse(formData.get("availability")),
    bestseller: formData.get("bestseller") === "on",
  });
  updateTag(CATALOG_TAG);
  redirect(`/admin/proizvodi?sacuvano=${id}#${id}`);
}

export async function saveBundle(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!bundles.some((b) => b.id === id)) redirect("/admin/proizvodi?greska=1");
  const pr = price.safeParse(formData.get("price"));
  if (!pr.success) redirect(`/admin/proizvodi?greska=${id}#${id}`);
  await setBundleOverride(id, { price: pr.data, availability: availability.parse(formData.get("availability")) });
  updateTag(CATALOG_TAG);
  redirect(`/admin/proizvodi?sacuvano=${id}#${id}`);
}
