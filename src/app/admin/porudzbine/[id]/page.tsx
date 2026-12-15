import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { setStatus } from "@/app/actions/admin";
import { LoginForm } from "@/components/admin/login-form";
import { StatusBadge } from "@/components/admin/status-badge";
import { defaultAdminLoginEnabled, isAdmin } from "@/lib/auth";
import { getOrderById, ORDER_STATUSES, STATUS_LABEL } from "@/lib/db";
import { formatDateTime, formatDay, formatMoney } from "@/lib/format";

export default function AdminOrderPage({ params, searchParams }: PageProps<"/admin/porudzbine/[id]">) {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-cream" />}>
      <OrderDetail params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function OrderDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (!(await isAdmin())) return <LoginForm testHint={defaultAdminLoginEnabled()} />;
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const o = await getOrderById(id);
  if (!o) notFound();

  return (
    <div className="mx-auto max-w-4xl">
      <Link href="/admin" className="text-sm text-muted underline">
        ← Sve porudžbine
      </Link>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-extrabold">Porudžbina {o.number}</h1>
        <StatusBadge status={o.status} />
        {o.test ? <span className="rounded bg-amber-200 px-1.5 py-0.5 text-xs font-bold text-amber-950">TEST</span> : null}
      </div>
      <p className="mt-1 text-sm text-muted">Primljena {formatDateTime(o.createdAt)}</p>

      {sp.sacuvano ? (
        <p role="status" className="mt-4 rounded-xl bg-herb-soft px-4 py-3 text-sm font-semibold text-herb">
          Status je sačuvan.
        </p>
      ) : null}

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <section className="rounded-2xl bg-white p-5 ring-1 ring-line">
          <h2 className="font-bold">Kupac i adresa</h2>
          <dl className="mt-3 space-y-1 text-sm">
            <div>{o.customer.name}</div>
            <div>
              <a href={`tel:${o.customer.phone}`} className="font-semibold underline">
                {o.customer.phone}
              </a>
            </div>
            {o.customer.email ? <div>{o.customer.email}</div> : null}
            <div>
              {o.customer.address}, {o.customer.postal} {o.customer.city}
            </div>
            {o.customer.note ? <div className="mt-2 rounded-lg bg-cream p-2">Napomena: {o.customer.note}</div> : null}
          </dl>
        </section>
        <section className="rounded-2xl bg-white p-5 ring-1 ring-line">
          <h2 className="font-bold">Isporuka i plaćanje</h2>
          <dl className="mt-3 space-y-1 text-sm">
            <div>{o.delivery.zoneLabel}</div>
            <div className="font-semibold">
              {formatDay(new Date(`${o.delivery.date}T12:00:00`))}, {o.delivery.slotLabel}
            </div>
            <div className="pt-2">
              {o.payment.method === "cod" ? "Plaćanje pouzećem" : "Platna kartica"} · status plaćanja: <strong>{o.payment.status}</strong>
            </div>
            {o.payment.reference ? <div className="text-xs text-muted">Referenca: {o.payment.reference}</div> : null}
          </dl>
        </section>
      </div>

      <section className="mt-4 rounded-2xl bg-white p-5 ring-1 ring-line">
        <h2 className="font-bold">Stavke</h2>
        <table className="mt-3 w-full text-sm">
          <tbody className="divide-y divide-line">
            {o.lines.map((l, i) => (
              <tr key={i}>
                <td className="py-2">
                  {l.name}
                  <span className="block text-xs text-muted">{l.variantLabel}</span>
                </td>
                <td className="num py-2 text-right">
                  {l.qty} × {formatMoney(l.unitPrice)}
                </td>
                <td className="num py-2 text-right font-semibold">{formatMoney(l.lineTotal)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t border-line">
            <tr>
              <td colSpan={2} className="pt-2 text-right text-muted">
                Međuzbir
              </td>
              <td className="num pt-2 text-right">{formatMoney(o.subtotal)}</td>
            </tr>
            <tr>
              <td colSpan={2} className="text-right text-muted">
                Dostava
              </td>
              <td className="num text-right">{o.deliveryFee ? formatMoney(o.deliveryFee) : "Besplatna"}</td>
            </tr>
            <tr>
              <td colSpan={2} className="text-right font-bold">
                Ukupno
              </td>
              <td className="num text-right text-lg font-extrabold">{formatMoney(o.total)}</td>
            </tr>
          </tfoot>
        </table>
      </section>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <section className="rounded-2xl bg-white p-5 ring-1 ring-line">
          <h2 className="font-bold">Promena statusa</h2>
          <form action={setStatus} className="mt-3 space-y-3">
            <input type="hidden" name="id" value={o.id} />
            <label className="block text-sm font-semibold" htmlFor="status">
              Novi status
            </label>
            <select id="status" name="status" defaultValue={o.status} className="field">
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABEL[s]}
                </option>
              ))}
            </select>
            <label className="block text-sm font-semibold" htmlFor="note">
              Interna napomena <span className="font-normal text-muted">(opciono)</span>
            </label>
            <input id="note" name="note" maxLength={300} className="field" placeholder="npr. kupac potvrdio telefonom" />
            <button className="btn btn-dark w-full">Sačuvaj status</button>
            <p className="text-xs text-muted">Obaveštenje kupcu: PLACEHOLDER — slanje SMS/e-pošte još nije povezano (vidi docs/INTEGRACIJE.md).</p>
          </form>
        </section>
        <section className="rounded-2xl bg-white p-5 ring-1 ring-line">
          <h2 className="font-bold">Istorija</h2>
          <ol className="mt-3 space-y-2 text-sm">
            {[...o.history].reverse().map((h, i) => (
              <li key={i} className="flex gap-3">
                <span className="w-32 shrink-0 text-muted">{formatDateTime(h.at)}</span>
                <span>
                  <strong>{STATUS_LABEL[h.status]}</strong>
                  {h.note ? <span className="block text-muted">{h.note}</span> : null}
                </span>
              </li>
            ))}
          </ol>
          <Link href={`/porudzbina/${o.token}`} className="mt-4 inline-block text-sm underline" target="_blank">
            Stranica porudžbine za kupca ↗
          </Link>
        </section>
      </div>
    </div>
  );
}
