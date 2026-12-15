"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useId, useMemo, useState } from "react";
import { AlertCircle, Banknote, ChevronDown, CreditCard, Loader2, Lock, MapPin } from "lucide-react";
import { placeOrder, type CheckoutState } from "@/app/actions/order";
import { CartSummaryRows, FreeDeliveryBar } from "@/components/cart/cart-parts";
import { useCatalog } from "@/components/providers/catalog-context";
import { market, zoneForPostal } from "@/config/store";
import { track } from "@/lib/analytics";
import { useCartItems, useCartReady } from "@/lib/cart-store";
import { deliveryDates, type DeliveryDate } from "@/lib/delivery";
import { formatMoney } from "@/lib/format";
import { computeCart } from "@/lib/pricing";

const SAVED_KEY = "fc-customer-v1";
type Fields = { name: string; phone: string; email: string; address: string; postal: string; city: string };
const EMPTY: Fields = { name: "", phone: "", email: "", address: "", postal: "", city: "" };

export function CheckoutForm({ cardEnabled, testMode }: { cardEnabled: boolean; testMode: boolean }) {
  const catalog = useCatalog();
  const items = useCartItems();
  const ready = useCartReady();
  const router = useRouter();
  const [state, action, pending] = useActionState<CheckoutState, FormData>(placeOrder, null);

  const [f, setF] = useState<Fields>(EMPTY);
  const [dates, setDates] = useState<DeliveryDate[]>([]);
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState("");
  const [payment, setPayment] = useState<"cod" | "card">("cod");
  const [note, setNote] = useState("");
  const [terms, setTerms] = useState(false);

  const zone = f.postal.length === 5 ? zoneForPostal(f.postal) : undefined;
  const totals = useMemo(() => computeCart(catalog, items, zone), [catalog, items, zone]);

  // Client-only: saved details + delivery dates (time-dependent).
  useEffect(() => {
    const id = setTimeout(() => {
      const ds = deliveryDates(new Date(), 5);
      setDates(ds);
      setDate((d) => d || ds[0]?.iso || "");
      try {
        const saved = JSON.parse(localStorage.getItem(SAVED_KEY) ?? "null") as Partial<Fields> | null;
        if (saved) setF((cur) => ({ ...cur, ...Object.fromEntries(Object.entries(saved).filter(([, v]) => typeof v === "string")) }));
      } catch {}
    }, 0);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    if (ready && items.length) track("begin_checkout", { currency: market.currency, value: totals.subtotal });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  useEffect(() => {
    if (state?.refresh) router.refresh();
  }, [state, router]);

  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    setF((cur) => {
      const next = { ...cur, [k]: v };
      if (k === "postal" && v.length === 5 && !cur.city) {
        const z = zoneForPostal(v);
        if (z) next.city = z.label.split(" – ")[0];
      }
      return next;
    });
  };
  const err = state?.errors ?? {};

  if (!ready) return <div className="h-96 animate-pulse rounded-[var(--radius-card)] bg-cream" aria-busy />;

  if (!items.length) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <p className="display text-4xl">Korpa je prazna</p>
        <p className="mt-2 text-muted">Dodajte proizvode pre plaćanja.</p>
        <Link href="/prodavnica" className="btn btn-primary mt-6">
          Nazad u prodavnicu
        </Link>
      </div>
    );
  }

  const canSubmit = !totals.belowMinimum && totals.lines.some((l) => l.available);
  const ctaTotal = totals.total;

  const summaryBody = (
    <>
      <ul className="space-y-3">
        {totals.lines.map((l) => (
          <li key={l.key} className={`flex items-center gap-3 ${l.available ? "" : "opacity-50"}`}>
            <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-cream">
              <Image src={l.image} alt="" fill sizes="48px" className="object-cover" />
              <span className="num absolute top-0 right-0 grid size-5 place-items-center rounded-bl-lg bg-ink text-[11px] font-bold text-bone">{l.item.qty}</span>
            </span>
            <span className="min-w-0 flex-1 text-sm">
              <span className="block truncate font-semibold">{l.name}</span>
              <span className="ticket block text-xs text-muted">{l.available ? l.variantLabel : "Nije dostupno — neće biti naručeno"}</span>
            </span>
            <span className="num text-sm font-semibold">{formatMoney(l.lineTotal)}</span>
          </li>
        ))}
      </ul>
      <Link href="/korpa" className="mt-3 inline-block text-xs font-semibold underline">
        Izmeni korpu
      </Link>
      <div className="mt-4 border-t border-line pt-4">
        <CartSummaryRows subtotal={totals.subtotal} deliveryFee={totals.deliveryFee} total={totals.total} />
        {!zone && totals.deliveryFee === null ? <p className="mt-1 text-xs text-muted">Cena dostave se prikazuje kada unesete poštanski broj.</p> : null}
        {totals.remainingForFree > 0 ? (
          <div className="mt-4">
            <FreeDeliveryBar subtotal={totals.subtotal} threshold={totals.freeThreshold} />
            <Link href="/prodavnica" className="mt-2 inline-block text-xs font-semibold underline">
              Dodaj još proizvoda
            </Link>
          </div>
        ) : null}
      </div>
    </>
  );

  return (
    <form
      action={action}
      onSubmit={() => {
        try {
          localStorage.setItem(SAVED_KEY, JSON.stringify(f));
        } catch {}
        track("add_payment_info", { payment_type: payment, value: ctaTotal });
      }}
      className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12"
    >
      <input type="hidden" name="items" value={JSON.stringify(items)} />
      <input type="hidden" name="expectedTotal" value={totals.total} />
      <input type="hidden" name="date" value={date} />
      <input type="hidden" name="slot" value={slot} />
      <input type="hidden" name="payment" value={payment} />

      {/* Summary — collapsible on mobile, sticky on desktop */}
      <aside className="min-w-0 lg:order-2 lg:col-span-5">
        <div className="lg:sticky lg:top-24">
          <details className="group rounded-[var(--radius-card)] bg-white ring-1 ring-line lg:hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between p-4 [&::-webkit-details-marker]:hidden">
              <span className="font-bold">
                Vaša porudžbina <span className="font-normal text-muted">({totals.itemCount})</span>
              </span>
              <span className="flex items-center gap-2">
                <span className="num font-extrabold">{formatMoney(totals.total)}</span>
                <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
              </span>
            </summary>
            <div className="border-t border-line p-4">{summaryBody}</div>
          </details>
          <div className="hidden rounded-[var(--radius-card)] bg-white ring-1 ring-line lg:block">
            <h2 className="p-5 pb-0 text-lg font-bold">
              Vaša porudžbina <span className="font-normal text-muted">({totals.itemCount})</span>
            </h2>
            <div className="p-5">{summaryBody}</div>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col gap-8 lg:order-1 lg:col-span-7">
        {state?.message ? (
          <div role="alert" className="flex gap-3 rounded-2xl bg-paprika-soft p-4 text-sm text-paprika-dark">
            <AlertCircle className="size-5 shrink-0" aria-hidden />
            <p>{state.message}</p>
          </div>
        ) : null}

        <Step n={1} title="Kontakt">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Ime i prezime" name="name" value={f.name} onChange={set("name")} autoComplete="name" required error={err.name} className="sm:col-span-2" />
            <Field label="Mobilni telefon" name="phone" value={f.phone} onChange={set("phone")} type="tel" inputMode="tel" autoComplete="tel" required placeholder="06x xxx xxxx" hint="Za dogovor oko isporuke." error={err.phone} />
            <Field label="E-mail (nije obavezno)" name="email" value={f.email} onChange={set("email")} type="email" autoComplete="email" error={err.email} />
          </div>
        </Step>

        <Step n={2} title="Adresa za dostavu">
          <div className="grid grid-cols-3 gap-4">
            <Field label="Ulica i broj, sprat, stan" name="address" value={f.address} onChange={set("address")} autoComplete="street-address" required error={err.address} className="col-span-3" />
            <Field label="Poštanski broj" name="postal" value={f.postal} onChange={set("postal")} inputMode="numeric" autoComplete="postal-code" pattern="\d{5}" maxLength={5} required error={err.postal} />
            <Field label="Mesto" name="city" value={f.city} onChange={set("city")} autoComplete="address-level2" required error={err.city} className="col-span-2" />
          </div>
          <div aria-live="polite" className="mt-3 min-h-5 text-sm">
            {f.postal.length === 5 ? (
              zone ? (
                <p className="flex items-center gap-2 text-herb">
                  <MapPin className="size-4" aria-hidden />
                  {zone.label} · dostava {totals.deliveryFee === 0 ? <strong>besplatna</strong> : <strong className="num">{formatMoney(zone.fee)}</strong>}
                </p>
              ) : (
                <p className="flex items-start gap-2 text-paprika-dark">
                  <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
                  <span>
                    Na ovaj poštanski broj trenutno ne dostavljamo.{" "}
                    <Link href="/dostava" className="underline">
                      Zone dostave
                    </Link>
                  </span>
                </p>
              )
            ) : null}
          </div>
        </Step>

        <Step n={3} title="Dan i termin isporuke">
          <fieldset className="min-w-0">
            <legend className="mb-2 text-sm font-semibold">Dan</legend>
            <div role="radiogroup" className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
              {dates.map((d) => (
                <button key={d.iso} type="button" role="radio" aria-checked={date === d.iso} onClick={() => setDate(d.iso)} className="chip h-auto shrink-0 flex-col rounded-2xl px-4 py-2.5">
                  <span className="text-xs capitalize opacity-75">{d.relative ?? d.short}</span>
                  <span className="font-bold">{d.label.split(", ")[1]}</span>
                </button>
              ))}
            </div>
            <FieldError id="date-err" msg={err.date} />
          </fieldset>
          <fieldset className="mt-4">
            <legend className="mb-2 text-sm font-semibold">Termin</legend>
            <div role="radiogroup" className="grid grid-cols-3 gap-2">
              {market.slots.map((s) => (
                <button key={s.id} type="button" role="radio" aria-checked={slot === s.id} onClick={() => setSlot(s.id)} className="chip num px-2 text-sm">
                  {s.label}
                </button>
              ))}
            </div>
            <FieldError id="slot-err" msg={err.slot} />
          </fieldset>
        </Step>

        <Step n={4} title="Plaćanje">
          <div role="radiogroup" className="grid gap-2">
            <PayOption active={payment === "cod"} onSelect={() => setPayment("cod")} icon={<Banknote className="size-5" aria-hidden />} title="Pouzećem" text="Plaćate gotovinom kuriru pri preuzimanju." />
            {cardEnabled ? (
              <PayOption
                active={payment === "card"}
                onSelect={() => setPayment("card")}
                icon={<CreditCard className="size-5" aria-hidden />}
                title={<>Platnom karticom {testMode ? <span className="ml-1 rounded bg-amber-200 px-1.5 py-0.5 text-[10px] font-bold">TEST</span> : null}</>}
                text={testMode ? "Simulacija plaćanja — nijedna kartica neće biti zadužena." : "Sigurno plaćanje na stranici banke (3-D Secure)."}
              />
            ) : null}
          </div>
          <FieldError id="payment-err" msg={err.payment} />
        </Step>

        <div>
          <label htmlFor="note" className="text-sm font-semibold">
            Napomena za kurira <span className="font-normal text-muted">(nije obavezno)</span>
          </label>
          <textarea id="note" name="note" value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={500} className="field mt-1.5 h-auto py-3" placeholder="npr. interfon ne radi, pozvati po dolasku" />
        </div>

        <div className="sticky bottom-0 z-10 -mx-4 border-t border-line bg-bone/95 px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0">
          <label className="mb-3 flex items-start gap-2.5 text-sm">
            <input type="checkbox" name="terms" checked={terms} onChange={(e) => setTerms(e.target.checked)} required className="mt-0.5 size-5 shrink-0 accent-[var(--color-ink)]" aria-describedby={err.terms ? "terms-err" : undefined} />
            <span>
              Prihvatam{" "}
              <Link href="/uslovi" target="_blank" className="font-semibold underline">
                uslove kupovine
              </Link>{" "}
              i{" "}
              <Link href="/privatnost" target="_blank" className="font-semibold underline">
                politiku privatnosti
              </Link>
              .
            </span>
          </label>
          <FieldError id="terms-err" msg={err.terms} />
          {totals.belowMinimum ? (
            <p className="mb-2 text-sm font-semibold text-paprika-dark">
              Minimalna porudžbina je {formatMoney(market.minOrder)} — dodajte još {formatMoney(market.minOrder - totals.subtotal)}.
            </p>
          ) : null}
          <button type="submit" disabled={!canSubmit || pending || (f.postal.length === 5 && !zone)} className="btn btn-primary min-h-14 w-full flex-col gap-0 text-base">
            {pending ? (
              <span className="flex items-center gap-2">
                <Loader2 className="size-5 animate-spin" aria-hidden /> Šaljemo porudžbinu…
              </span>
            ) : (
              <>
                <span>
                  {payment === "card" ? "Nastavi na plaćanje" : "Poruči"} · <span className="num">{formatMoney(ctaTotal)}</span>
                </span>
                <span className="text-[11px] font-medium opacity-85">porudžbina sa obavezom plaćanja</span>
              </>
            )}
          </button>
          <p className="mt-2 flex items-center justify-center gap-1.5 text-xs text-muted">
            <Lock className="size-3" aria-hidden /> Podaci se koriste samo za isporuku ove porudžbine.
          </p>
        </div>
      </div>
    </form>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={`step-${n}`}>
      <h2 id={`step-${n}`} className="mb-4 flex items-center gap-3 text-lg font-bold">
        <span className="num grid size-7 place-items-center rounded-full bg-ink text-sm text-bone">{n}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Field({
  label,
  hint,
  error,
  className = "",
  ...input
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string; name: string; hint?: string; error?: string }) {
  const id = useId();
  const describedBy = [hint ? `${id}-h` : "", error ? `${id}-e` : ""].filter(Boolean).join(" ") || undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <input id={id} className={`field mt-1.5 ${error ? "ring-2 ring-paprika" : ""}`} aria-invalid={!!error} aria-describedby={describedBy} {...input} />
      {hint && !error ? (
        <p id={`${id}-h`} className="mt-1 text-xs text-muted">
          {hint}
        </p>
      ) : null}
      <FieldError id={`${id}-e`} msg={error} />
    </div>
  );
}

function FieldError({ id, msg }: { id: string; msg?: string }) {
  if (!msg) return null;
  return (
    <p id={id} className="mt-1 text-xs font-semibold text-paprika-dark">
      {msg}
    </p>
  );
}

function PayOption({ active, onSelect, icon, title, text }: { active: boolean; onSelect: () => void; icon: React.ReactNode; title: React.ReactNode; text: string }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onSelect}
      className={`flex items-center gap-3 rounded-2xl p-4 text-left ring-1 transition ${active ? "bg-white ring-2 ring-ink" : "bg-white/60 ring-line hover:ring-ink/30"}`}
    >
      <span className={`grid size-5 shrink-0 place-items-center rounded-full ring-2 ${active ? "ring-ink" : "ring-line"}`}>
        {active ? <span className="size-2.5 rounded-full bg-ink" /> : null}
      </span>
      <span className="text-ink-3">{icon}</span>
      <span>
        <span className="block font-bold">{title}</span>
        <span className="block text-sm text-muted">{text}</span>
      </span>
    </button>
  );
}
