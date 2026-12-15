import Link from "next/link";
import { Suspense } from "react";
import { LoginForm, LogoutButton } from "@/components/admin/login-form";
import { StatusBadge } from "@/components/admin/status-badge";
import { defaultAdminLoginEnabled, isAdmin } from "@/lib/auth";
import { listOrders, ORDER_STATUSES, STATUS_LABEL } from "@/lib/db";
import { formatDateTime, formatDay, formatMoney } from "@/lib/format";

export default function AdminPage({ searchParams }: PageProps<"/admin">) {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-cream" />}>
      <AdminHome searchParams={searchParams} />
    </Suspense>
  );
}

async function AdminHome({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (!(await isAdmin())) return <LoginForm testHint={defaultAdminLoginEnabled()} />;
  const sp = await searchParams;
  const filter = typeof sp.status === "string" && (ORDER_STATUSES as readonly string[]).includes(sp.status) ? sp.status : "";
  const all = await listOrders();
  const orders = filter ? all.filter((o) => o.status === filter) : all;

  const active = all.filter((o) => !["isporucena", "otkazana", "ceka-placanje"].includes(o.status));
  const revenue = all.filter((o) => o.status !== "otkazana" && o.status !== "ceka-placanje").reduce((s, o) => s + o.total, 0);
  const aov = all.length ? Math.round(revenue / Math.max(1, all.filter((o) => o.status !== "otkazana" && o.status !== "ceka-placanje").length)) : 0;

  const byDate = new Map<string, number>();
  for (const o of active) byDate.set(o.delivery.date, (byDate.get(o.delivery.date) ?? 0) + 1);

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold">Porudžbine</h1>
        <LogoutButton />
      </div>

      <dl className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Aktivne porudžbine" value={String(active.length)} />
        <Stat label="Nove (za potvrdu)" value={String(all.filter((o) => o.status === "nova").length)} highlight />
        <Stat label="Promet (bez otkazanih)" value={formatMoney(revenue)} />
        <Stat label="Prosečna porudžbina" value={formatMoney(aov)} />
      </dl>

      {byDate.size ? (
        <div className="mt-4 flex flex-wrap gap-2 text-sm">
          <span className="text-muted">Isporuke po danu:</span>
          {[...byDate.entries()]
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([d, n]) => (
              <span key={d} className="rounded-full bg-white px-3 py-1 ring-1 ring-line">
                {formatDay(new Date(`${d}T12:00:00`))} · <strong>{n}</strong>
              </span>
            ))}
        </div>
      ) : null}

      <nav className="no-scrollbar mt-6 flex gap-2 overflow-x-auto" aria-label="Filter po statusu">
        <Link href="/admin" className="chip" data-active={!filter}>
          Sve ({all.length})
        </Link>
        {ORDER_STATUSES.map((s) => (
          <Link key={s} href={`/admin?status=${s}`} className="chip" data-active={filter === s}>
            {STATUS_LABEL[s]} ({all.filter((o) => o.status === s).length})
          </Link>
        ))}
      </nav>

      {orders.length ? (
        <div className="mt-4 overflow-x-auto rounded-2xl bg-white ring-1 ring-line">
          <table className="w-full min-w-[56rem] text-left text-sm">
            <thead className="border-b border-line text-muted">
              <tr>
                <th className="p-3 font-semibold">Broj</th>
                <th className="p-3 font-semibold">Primljena</th>
                <th className="p-3 font-semibold">Kupac</th>
                <th className="p-3 font-semibold">Isporuka</th>
                <th className="p-3 font-semibold">Plaćanje</th>
                <th className="p-3 text-right font-semibold">Iznos</th>
                <th className="p-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-cream/50">
                  <td className="p-3 font-semibold">
                    <Link href={`/admin/porudzbine/${o.id}`} className="underline">
                      {o.number}
                    </Link>
                    {o.test ? <span className="ml-1 text-[10px] font-bold text-amber-700">TEST</span> : null}
                  </td>
                  <td className="p-3 text-muted">{formatDateTime(o.createdAt)}</td>
                  <td className="p-3">
                    {o.customer.name}
                    <span className="block text-xs text-muted">
                      {o.customer.phone} · {o.customer.city}
                    </span>
                  </td>
                  <td className="p-3">
                    {formatDay(new Date(`${o.delivery.date}T12:00:00`))}
                    <span className="block text-xs text-muted">{o.delivery.slotLabel}</span>
                  </td>
                  <td className="p-3">{o.payment.method === "cod" ? "Pouzeće" : `Kartica · ${o.payment.status}`}</td>
                  <td className="num p-3 text-right font-semibold">{formatMoney(o.total)}</td>
                  <td className="p-3">
                    <StatusBadge status={o.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="mt-8 rounded-2xl bg-white p-8 text-center text-muted ring-1 ring-line">Nema porudžbina{filter ? " sa ovim statusom" : ""}.</p>
      )}
    </div>
  );
}

function Stat({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={`rounded-2xl p-4 ring-1 ${highlight ? "bg-ink text-bone ring-ink" : "bg-white ring-line"}`}>
      <dt className={`text-xs ${highlight ? "text-bone/70" : "text-muted"}`}>{label}</dt>
      <dd className="num mt-1 text-2xl font-extrabold">{value}</dd>
    </div>
  );
}
