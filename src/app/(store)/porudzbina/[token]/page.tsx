import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AlertTriangle, Check, CheckCircle2, Clock, Phone, Snowflake } from "lucide-react";
import { retryPayment, switchToCod } from "@/app/actions/order";
import { ClearCart, ReorderButton } from "@/components/checkout/order-client";
import { brand } from "@/config/brand";
import { market } from "@/config/store";
import { getOrderByToken, STATUS_LABEL, type Order, type OrderStatus } from "@/lib/db";
import { formatDateTime, formatDay, formatMoney } from "@/lib/format";
import { cardPaymentsEnabled } from "@/lib/payments";

export const metadata: Metadata = {
  title: "Vaša porudžbina",
  robots: { index: false, follow: false },
};

export default function OrderPage({ params, searchParams }: PageProps<"/porudzbina/[token]">) {
  return (
    <div className="container-x pt-8 pb-16 md:pt-12">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-[var(--radius-card)] bg-cream" />}>
        <OrderView params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

const FLOW: OrderStatus[] = ["nova", "potvrdjena", "u-pripremi", "na-putu", "isporucena"];

async function OrderView({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ token }, sp] = await Promise.all([params, searchParams]);
  const order = await getOrderByToken(token);
  if (!order) notFound();

  const awaitingPayment = order.status === "ceka-placanje";
  const paymentProblem = awaitingPayment && (sp.placanje === "odbijeno" || sp.placanje === "greska" || order.payment.status === "odbijeno");
  const deliveryDay = formatDay(new Date(`${order.delivery.date}T12:00:00`));
  const reorderItems = order.lines.map((l) => ({ type: l.type, id: l.id, variantId: l.variantId, qty: l.qty }));

  return (
    <div className="mx-auto max-w-3xl">
      <ClearCart
        token={order.token}
        purchase={awaitingPayment || order.status === "otkazana" ? undefined : { number: order.number, value: order.total, payment: order.payment.method }}
      />

      {paymentProblem ? (
        <PaymentProblem order={order} />
      ) : awaitingPayment ? (
        <PaymentPending order={order} />
      ) : order.status === "otkazana" ? (
        <header className="mb-8">
          <p className="eyebrow text-paprika">Porudžbina {order.number}</p>
          <h1 className="display mt-1 text-5xl">Porudžbina je otkazana</h1>
          <p className="mt-2 text-muted">Za pitanja pozovite {brand.contact.phone}.</p>
        </header>
      ) : (
        <header className="mb-8 text-center sm:text-left">
          <span className="mb-4 inline-grid size-14 place-items-center rounded-full bg-herb text-bone">
            <Check className="size-7" aria-hidden strokeWidth={3} />
          </span>
          <p className="eyebrow text-herb">Porudžbina {order.number} je primljena</p>
          <h1 className="display mt-1 text-5xl md:text-6xl">
            Hvala, {order.customer.name.split(" ")[0]}! <span className="accent normal-case">Spremamo vašu piletinu.</span>
          </h1>
          <p className="mt-3 text-muted">
            Isporuka: <strong className="text-ink">{deliveryDay}</strong>, {order.delivery.slotLabel}. Ako bude potrebno, kontaktiraćemo vas na {order.customer.phone}.
          </p>
          {/* PLACEHOLDER: e-mail/SMS confirmation — connect a provider in src/lib/notify.ts, then mention it here */}
        </header>
      )}

      {order.test ? (
        <p className="mb-6 rounded-xl bg-amber-100 px-4 py-2 text-sm text-amber-950">TEST porudžbina — neće biti isporučena niti naplaćena.</p>
      ) : null}

      {!awaitingPayment && order.status !== "otkazana" ? <Timeline status={order.status} /> : null}

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <section className="rounded-[var(--radius-card)] bg-white p-5 ring-1 ring-line">
          <h2 className="eyebrow mb-3 text-muted">Dostava</h2>
          <p className="font-semibold">{order.customer.name}</p>
          <p className="text-sm">{order.customer.address}</p>
          <p className="text-sm">
            {order.customer.postal} {order.customer.city}
          </p>
          <p className="mt-2 text-sm text-muted">{order.customer.phone}</p>
          <p className="mt-3 flex items-center gap-2 text-sm">
            <Clock className="size-4 text-muted" aria-hidden /> {deliveryDay}, {order.delivery.slotLabel}
          </p>
          {order.customer.note ? <p className="mt-2 text-sm text-muted">Napomena: {order.customer.note}</p> : null}
        </section>
        <section className="rounded-[var(--radius-card)] bg-white p-5 ring-1 ring-line">
          <h2 className="eyebrow mb-3 text-muted">Plaćanje</h2>
          <p className="font-semibold">
            {order.payment.method === "cod" ? "Pouzećem — gotovinom kuriru" : "Platnom karticom"}
          </p>
          <p className="text-sm text-muted">
            {order.payment.status === "placeno"
              ? "Plaćeno ✓"
              : order.payment.status === "pouzecem"
                ? `Pripremite ${formatMoney(order.total)} pri preuzimanju.`
                : order.payment.status === "odbijeno"
                  ? "Plaćanje nije uspelo"
                  : "Čeka potvrdu banke"}
          </p>
          <p className="mt-3 text-xs text-muted">Poručeno {formatDateTime(order.createdAt)}</p>
        </section>
      </div>

      <section className="mt-4 rounded-[var(--radius-card)] bg-white p-5 ring-1 ring-line">
        <h2 className="eyebrow mb-3 text-muted">Stavke</h2>
        <ul className="divide-y divide-line">
          {order.lines.map((l) => (
            <li key={`${l.type}:${l.id}:${l.variantId ?? ""}`} className="flex justify-between gap-4 py-2.5 text-sm">
              <span>
                <span className="font-semibold">
                  {l.qty} × {l.name}
                </span>
                <span className="ticket block text-xs text-muted">{l.variantLabel}</span>
              </span>
              <span className="num font-semibold">{formatMoney(l.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-3 space-y-1.5 border-t border-line pt-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted">Proizvodi</dt>
            <dd className="num">{formatMoney(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Dostava ({order.delivery.zoneLabel})</dt>
            <dd className={`num ${order.deliveryFee === 0 ? "font-semibold text-herb" : ""}`}>{order.deliveryFee === 0 ? "Besplatna" : formatMoney(order.deliveryFee)}</dd>
          </div>
          <div className="flex justify-between border-t border-line pt-2 text-base">
            <dt className="font-bold">Ukupno</dt>
            <dd className="num font-extrabold">{formatMoney(order.total)}</dd>
          </div>
        </dl>
        <p className="mt-2 text-xs text-muted">{market.vatNote} Konačna masa celih komada može neznatno odstupati; cena se ne menja.</p>
        {/* PLACEHOLDER: confirm weight-variance policy with the business */}
      </section>

      <div className="mt-6 flex flex-col gap-3 rounded-[var(--radius-card)] bg-cream p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3 text-sm">
          <Snowflake className="mt-0.5 size-5 shrink-0 text-herb" aria-hidden />
          <p>Po prijemu odmah stavite meso u frižider (0–{market.coldChain.maxTempC} °C). Rok upotrebe piše na etiketi svakog pakovanja.</p>
        </div>
        <ReorderButton items={reorderItems} />
      </div>

      <p className="mt-6 flex items-start gap-2 text-sm text-muted">
        <Phone className="mt-0.5 size-4 shrink-0" aria-hidden />
        <span>
          Izmena ili pitanje? Pozovite{" "}
          <a href={brand.contact.phoneHref} className="font-semibold whitespace-nowrap text-ink underline">
            {brand.contact.phone}
          </a>{" "}
          i navedite broj {order.number}.
        </span>
      </p>
      <p className="mt-2 text-xs text-muted">Sačuvajte ovaj link — na njemu uvek možete videti status porudžbine.</p>

      <div className="mt-8">
        <Link href="/prodavnica" className="text-sm font-semibold underline">
          Nazad u prodavnicu
        </Link>
      </div>
    </div>
  );
}

function Timeline({ status }: { status: OrderStatus }) {
  const idx = FLOW.indexOf(status);
  return (
    <ol className="grid grid-cols-5 gap-1" aria-label="Status porudžbine">
      {FLOW.map((s, i) => {
        const done = i <= idx;
        return (
          <li key={s} className="flex flex-col gap-2" aria-current={i === idx ? "step" : undefined}>
            <span className={`h-1.5 rounded-full ${done ? "bg-herb" : "bg-sand"}`} />
            <span className={`text-[11px] leading-tight sm:text-xs ${i === idx ? "font-bold text-ink" : done ? "text-ink-3" : "text-muted"}`}>
              {i === 0 ? "Primljena" : STATUS_LABEL[s]}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function PaymentProblem({ order }: { order: Order }) {
  return (
    <header className="mb-8 rounded-[var(--radius-card)] bg-paprika-soft p-6">
      <AlertTriangle className="size-7 text-paprika-dark" aria-hidden />
      <h1 className="display mt-3 text-4xl md:text-5xl">Plaćanje nije prošlo</h1>
      <p className="mt-2 text-paprika-dark">
        Porudžbina {order.number} je sačuvana, ali kartica nije zadužena. Pokušajte ponovo ili platite pouzećem — sve ostalo ostaje isto.
      </p>
      <div className="mt-5 flex flex-col gap-2 sm:flex-row">
        <form action={switchToCod}>
          <input type="hidden" name="token" value={order.token} />
          <button className="btn btn-primary w-full sm:w-auto">Plati pouzećem</button>
        </form>
        {cardPaymentsEnabled() ? (
          <form action={retryPayment}>
            <input type="hidden" name="token" value={order.token} />
            <button className="btn btn-outline w-full sm:w-auto">Pokušaj ponovo karticom</button>
          </form>
        ) : null}
      </div>
    </header>
  );
}

function PaymentPending({ order }: { order: Order }) {
  return (
    <header className="mb-8 rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-line">
      <CheckCircle2 className="size-7 text-muted" aria-hidden />
      <h1 className="display mt-3 text-4xl md:text-5xl">Čekamo potvrdu plaćanja</h1>
      <p className="mt-2 text-muted">Porudžbina {order.number} biće potvrđena čim banka potvrdi plaćanje.</p>
      <div className="mt-5 flex flex-col gap-2 sm:flex-row">
        <form action={retryPayment}>
          <input type="hidden" name="token" value={order.token} />
          <button className="btn btn-primary w-full sm:w-auto">Nastavi na plaćanje</button>
        </form>
        <form action={switchToCod}>
          <input type="hidden" name="token" value={order.token} />
          <button className="btn btn-outline w-full sm:w-auto">Plati pouzećem</button>
        </form>
      </div>
    </header>
  );
}
