import Link from "next/link";
import { Suspense } from "react";
import { saveBundle, saveProduct } from "@/app/actions/admin";
import { LoginForm } from "@/components/admin/login-form";
import { defaultAdminLoginEnabled, isAdmin } from "@/lib/auth";
import { getCatalogFresh } from "@/lib/catalog";
import { formatMoney } from "@/lib/format";
import { pricePerKg } from "@/lib/pricing";
import type { Availability } from "@/lib/types";

const AVAIL: Record<Availability, string> = {
  in_stock: "Na stanju",
  limited: "Ograničene količine",
  out_of_stock: "Nema na stanju",
};

export default function AdminProductsPage({ searchParams }: PageProps<"/admin/proizvodi">) {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-cream" />}>
      <Products searchParams={searchParams} />
    </Suspense>
  );
}

async function Products({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (!(await isAdmin())) return <LoginForm testHint={defaultAdminLoginEnabled()} />;
  const [sp, catalog] = await Promise.all([searchParams, getCatalogFresh()]);
  const saved = typeof sp.sacuvano === "string" ? sp.sacuvano : null;
  const failed = typeof sp.greska === "string" ? sp.greska : null;

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-extrabold">Cene i dostupnost</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Izmene su odmah vidljive u prodavnici. „Stara cena“ unesite samo ako je to stvarna cena po kojoj je proizvod prethodno prodavan (propisi o
        isticanju sniženja) — u suprotnom ostavite prazno.
      </p>
      {failed ? (
        <p role="alert" className="mt-4 rounded-xl bg-paprika-soft px-4 py-3 text-sm font-semibold text-paprika-dark">
          Izmena nije sačuvana — proverite da su sve cene celi brojevi veći od nule.
        </p>
      ) : null}

      <h2 className="mt-8 text-lg font-bold">Proizvodi</h2>
      <div className="mt-3 space-y-4">
        {catalog.products.map((p) => (
          <form key={p.id} id={p.id} action={saveProduct} className="scroll-mt-20 rounded-2xl bg-white p-5 ring-1 ring-line">
            <input type="hidden" name="id" value={p.id} />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold">
                <Link href={`/proizvod/${p.slug}`} className="hover:underline" target="_blank">
                  {p.name}
                </Link>
              </h3>
              {saved === p.id ? (
                <span role="status" className="text-sm font-semibold text-herb">
                  ✓ Sačuvano
                </span>
              ) : null}
            </div>
            <table className="mt-3 w-full text-sm">
              <thead className="text-left text-xs text-muted">
                <tr>
                  <th className="pb-1 font-semibold">Pakovanje</th>
                  <th className="pb-1 font-semibold">Cena (RSD)</th>
                  <th className="pb-1 font-semibold">Stara cena (RSD)</th>
                  <th className="hidden pb-1 font-semibold sm:table-cell">Cena / kg</th>
                </tr>
              </thead>
              <tbody>
                {p.variants.map((v) => (
                  <tr key={v.id}>
                    <td className="py-1 pr-2">{v.label}</td>
                    <td className="py-1 pr-2">
                      <input
                        name={`price:${v.id}`}
                        defaultValue={v.price}
                        inputMode="numeric"
                        pattern="[0-9]*"
                        required
                        aria-label={`Cena ${v.label}`}
                        className="field h-10 w-28"
                      />
                    </td>
                    <td className="py-1 pr-2">
                      <input
                        name={`compare:${v.id}`}
                        defaultValue={v.compareAtPrice ?? ""}
                        inputMode="numeric"
                        pattern="[0-9]*"
                        aria-label={`Stara cena ${v.label}`}
                        className="field h-10 w-28"
                      />
                    </td>
                    <td className="num hidden py-1 text-muted sm:table-cell">{formatMoney(pricePerKg(v.price, v.grams))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-3 flex flex-wrap items-center gap-4">
              <select name="availability" defaultValue={p.availability} aria-label="Dostupnost" className="field h-10 w-auto">
                {Object.entries(AVAIL).map(([k, l]) => (
                  <option key={k} value={k}>
                    {l}
                  </option>
                ))}
              </select>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="bestseller" defaultChecked={p.bestseller} className="size-4 accent-paprika" />
                Najprodavanije
              </label>
              <button className="btn btn-dark ml-auto h-10">Sačuvaj</button>
            </div>
          </form>
        ))}
      </div>

      <h2 className="mt-10 text-lg font-bold">Paketi</h2>
      <div className="mt-3 space-y-4">
        {catalog.bundles.map((b) => (
          <form key={b.id} id={b.id} action={saveBundle} className="scroll-mt-20 flex flex-wrap items-center gap-3 rounded-2xl bg-white p-5 ring-1 ring-line">
            <input type="hidden" name="id" value={b.id} />
            <h3 className="mr-auto font-bold">
              <Link href={`/proizvod/${b.slug}`} className="hover:underline" target="_blank">
                {b.name}
              </Link>
              {saved === b.id ? (
                <span role="status" className="ml-2 text-sm font-semibold text-herb">
                  ✓ Sačuvano
                </span>
              ) : null}
            </h3>
            <input name="price" defaultValue={b.price} inputMode="numeric" pattern="[0-9]*" required aria-label={`Cena paketa ${b.name}`} className="field h-10 w-28" />
            <select name="availability" defaultValue={b.availability} aria-label="Dostupnost" className="field h-10 w-auto">
              {Object.entries(AVAIL).map(([k, l]) => (
                <option key={k} value={k}>
                  {l}
                </option>
              ))}
            </select>
            <button className="btn btn-dark h-10">Sačuvaj</button>
          </form>
        ))}
      </div>
    </div>
  );
}
