"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { isTestMode, market, zoneForPostal } from "@/config/store";
import { getCatalogFresh } from "@/lib/catalog";
import { createOrder, getOrderByToken, updateOrder, type OrderLine } from "@/lib/db";
import { deliveryDates } from "@/lib/delivery";
import { formatMoney } from "@/lib/format";
import { notifyOrderPlaced } from "@/lib/notify";
import { cardPaymentsEnabled, getPaymentProvider } from "@/lib/payments";
import { computeCart, MAX_QTY, type CartItem } from "@/lib/pricing";

export type CheckoutState = {
  ok: false;
  message?: string;
  errors?: Partial<Record<string, string>>;
  /** Client should refresh catalog data (prices/availability changed). */
  refresh?: boolean;
} | null;

const PHONE = /^(\+381|00381|0)[1-9]\d{6,9}$/;

const itemSchema = z.object({
  type: z.enum(["product", "bundle"]),
  id: z.string().min(1).max(80),
  variantId: z.string().max(80).optional(),
  qty: z.number().int().min(1).max(MAX_QTY),
});

const schema = z.object({
  name: z.string().trim().min(3, "Unesite ime i prezime.").max(80),
  phone: z
    .string()
    .transform((s) => s.replace(/[\s\-/().]/g, ""))
    .refine((s) => PHONE.test(s), "Unesite ispravan broj telefona, npr. 060 123 4567."),
  email: z.union([z.literal(""), z.email("Unesite ispravnu e-mail adresu.")]),
  address: z.string().trim().min(5, "Unesite ulicu i broj.").max(140),
  postal: z.string().trim().regex(/^\d{5}$/, "Poštanski broj ima 5 cifara."),
  city: z.string().trim().min(2, "Unesite mesto.").max(60),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Izaberite dan isporuke."),
  slot: z.string().min(1, "Izaberite termin isporuke."),
  payment: z.enum(["cod", "card"]),
  note: z.string().trim().max(500).optional(),
  terms: z.literal("on", { error: "Potrebno je da prihvatite uslove kupovine." }),
  items: z.string().transform((s, ctx) => {
    try {
      return z.array(itemSchema).min(1).max(40).parse(JSON.parse(s));
    } catch {
      ctx.addIssue({ code: "custom", message: "Korpa je prazna ili neispravna." });
      return z.NEVER;
    }
  }),
  expectedTotal: z.coerce.number().int().nonnegative(),
});

export async function placeOrder(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  const raw = Object.fromEntries(formData.entries());
  const parsed = schema.safeParse({ ...raw, terms: raw.terms ?? "", email: raw.email ?? "", note: raw.note ?? "" });
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const k = String(issue.path[0] ?? "form");
      errors[k] ??= issue.message;
    }
    return { ok: false, errors, message: errors.items ?? "Proverite označena polja." };
  }
  const d = parsed.data;

  const zone = zoneForPostal(d.postal);
  if (!zone) return { ok: false, errors: { postal: "Na ovaj poštanski broj trenutno ne dostavljamo." } };

  const dates = deliveryDates(new Date(), 7);
  if (!dates.some((x) => x.iso === d.date)) return { ok: false, errors: { date: "Izabrani dan više nije dostupan. Izaberite drugi." } };
  const slot = market.slots.find((s) => s.id === d.slot);
  if (!slot) return { ok: false, errors: { slot: "Izaberite termin isporuke." } };

  if (d.payment === "card" && !cardPaymentsEnabled()) return { ok: false, errors: { payment: "Plaćanje karticom trenutno nije dostupno." } };

  const catalog = await getCatalogFresh();
  const items: CartItem[] = d.items;
  const totals = computeCart(catalog, items, zone);
  const valid = totals.lines.filter((l) => l.available);
  if (!valid.length) return { ok: false, message: "Proizvodi iz korpe trenutno nisu dostupni.", refresh: true };
  if (totals.belowMinimum) return { ok: false, message: `Minimalna vrednost porudžbine je ${formatMoney(market.minOrder)}.` };
  if (totals.total !== d.expectedTotal || totals.unavailable.length) {
    return {
      ok: false,
      refresh: true,
      message: `Cene ili dostupnost su se u međuvremenu promenile. Novi iznos je ${formatMoney(totals.total)} — proverite porudžbinu i potvrdite ponovo.`,
    };
  }

  const lines: OrderLine[] = valid.map((l) => ({
    type: l.item.type,
    id: l.item.id,
    variantId: l.item.variantId,
    name: l.name,
    variantLabel: l.variantLabel,
    qty: l.item.qty,
    unitPrice: l.unitPrice,
    lineTotal: l.lineTotal,
  }));

  const card = d.payment === "card";
  const provider = card ? getPaymentProvider() : null;
  const order = await createOrder({
    test: isTestMode,
    status: card ? "ceka-placanje" : "nova",
    payment: { method: d.payment, status: card ? "na-cekanju" : "pouzecem", provider: provider?.id ?? "cod" },
    customer: { name: d.name, phone: d.phone, email: d.email, address: d.address, city: d.city, postal: d.postal, note: d.note || undefined },
    delivery: { zoneId: zone.id, zoneLabel: zone.label, date: d.date, slotId: slot.id, slotLabel: slot.label },
    lines,
    subtotal: totals.subtotal,
    deliveryFee: totals.deliveryFee ?? zone.fee,
    total: totals.total,
  });

  if (!card) {
    await notifyOrderPlaced(order);
    redirect(`/porudzbina/${order.token}`);
  }

  let url: string;
  try {
    const res = await provider!.start(order);
    await updateOrder(order.id, (o) => {
      o.payment.reference = res.reference;
    });
    url = res.redirectUrl;
  } catch (e) {
    console.error("[payment] start failed", e);
    redirect(`/porudzbina/${order.token}?placanje=greska`);
  }
  redirect(url);
}

/** Retry card payment for an order whose payment failed / was abandoned. */
export async function retryPayment(formData: FormData) {
  const token = String(formData.get("token") ?? "");
  const order = await getOrderByToken(token);
  if (!order || order.status !== "ceka-placanje") redirect(`/porudzbina/${token}`);
  const provider = getPaymentProvider();
  if (!provider || !cardPaymentsEnabled()) redirect(`/porudzbina/${token}?placanje=greska`);
  let url: string;
  try {
    const res = await provider.start(order);
    await updateOrder(order.id, (o) => {
      o.payment.status = "na-cekanju";
      o.payment.reference = res.reference;
    });
    url = res.redirectUrl;
  } catch {
    redirect(`/porudzbina/${token}?placanje=greska`);
  }
  redirect(url);
}

/** Recovery path: keep the order, pay cash on delivery instead. */
export async function switchToCod(formData: FormData) {
  const token = String(formData.get("token") ?? "");
  const order = await getOrderByToken(token);
  if (order && order.status === "ceka-placanje") {
    const updated = await updateOrder(order.id, (o) => {
      o.payment = { method: "cod", status: "pouzecem", provider: "cod" };
      o.status = "nova";
      o.history.push({ at: new Date().toISOString(), status: "nova", note: "Kupac je promenio način plaćanja na pouzeće." });
    });
    if (updated) await notifyOrderPlaced(updated);
  }
  redirect(`/porudzbina/${token}`);
}

/** Test-gateway callback (simulates the acquirer's signed return). Disabled outside test mode. */
export async function mockPaymentResult(formData: FormData) {
  const token = String(formData.get("token") ?? "");
  const outcome = String(formData.get("outcome") ?? "");
  if (!isTestMode) redirect("/");
  const order = await getOrderByToken(token);
  if (!order || order.payment.method !== "card" || order.status !== "ceka-placanje") redirect(`/porudzbina/${token}`);
  if (outcome === "success") {
    const updated = await updateOrder(order.id, (o) => {
      o.payment.status = "placeno";
      o.status = "nova";
      o.history.push({ at: new Date().toISOString(), status: "nova", note: `Plaćeno karticom (test) · ${o.payment.reference ?? ""}` });
    });
    if (updated) await notifyOrderPlaced(updated);
    redirect(`/porudzbina/${token}`);
  }
  await updateOrder(order.id, (o) => {
    o.payment.status = "odbijeno";
    o.history.push({ at: new Date().toISOString(), status: "ceka-placanje", note: "Plaćanje odbijeno (test)" });
  });
  redirect(`/porudzbina/${token}?placanje=odbijeno`);
}
