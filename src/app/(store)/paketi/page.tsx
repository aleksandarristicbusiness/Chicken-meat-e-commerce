import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calculator, ListChecks, Users } from "lucide-react";
import { BundleCard } from "@/components/product/bundle-card";
import { freeDeliveryThreshold } from "@/config/store";
import { getCatalog } from "@/lib/catalog";
import { formatKg, formatMoney } from "@/lib/format";
import { bundleValue } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Paketi piletine — porodični, nedeljni, roštilj i štedni",
  description: "Paketi sveže piletine sa uštedom u odnosu na pojedinačne cene. Porodični, nedeljni, roštilj i štedni paket.",
  alternates: { canonical: "/paketi" },
};

export default async function BundlesPage() {
  const catalog = await getCatalog();
  const bundles = [...catalog.bundles].sort((a, b) => a.rank - b.rank);
  return (
    <>
      <section className="bg-ink text-bone">
        <div className="container-x py-12 md:py-16">
          <p className="eyebrow text-paprika-soft">Paketi</p>
          <h1 className="display mt-1 max-w-3xl text-5xl md:text-7xl">
            Jedna porudžbina. <span className="accent normal-case text-paprika-soft">Cela nedelja rešena.</span>
          </h1>
          <ul className="mt-8 grid max-w-3xl gap-4 text-sm sm:grid-cols-3">
            <li className="flex gap-3">
              <Calculator className="size-5 shrink-0 text-paprika-soft" aria-hidden />
              <span>Ušteda je izračunata iz pojedinačnih cena istih proizvoda — bez izmišljenih „starih cena”.</span>
            </li>
            <li className="flex gap-3">
              <Users className="size-5 shrink-0 text-paprika-soft" aria-hidden />
              <span>Broj porcija računamo kao ≈ 200 g mesa po odrasloj osobi.</span>
            </li>
            <li className="flex gap-3">
              <ListChecks className="size-5 shrink-0 text-paprika-soft" aria-hidden />
              <span>Sadržaj svakog paketa je tačno naveden — znate šta dobijate pre nego što poručite.</span>
            </li>
          </ul>
        </div>
      </section>

      <section className="container-x py-12 md:py-16" aria-label="Svi paketi">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {bundles.map((b) => (
            <BundleCard key={b.id} bundle={b} featured={b.id === "porodicni-paket"} />
          ))}
        </div>

        <div className="mt-14 overflow-x-auto rounded-[var(--radius-card)] bg-white ring-1 ring-line">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <caption className="p-5 text-left text-lg font-bold">Uporedite pakete</caption>
            <thead className="bg-cream text-xs uppercase tracking-wider text-muted">
              <tr>
                <th scope="col" className="px-5 py-3">Paket</th>
                <th scope="col" className="px-5 py-3">Za koga</th>
                <th scope="col" className="px-5 py-3">Količina</th>
                <th scope="col" className="px-5 py-3">Porcije</th>
                <th scope="col" className="px-5 py-3">Cena</th>
                <th scope="col" className="px-5 py-3">Ušteda</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {bundles.map((b) => {
                const v = bundleValue(catalog, b);
                return (
                  <tr key={b.id}>
                    <th scope="row" className="px-5 py-4 font-bold">
                      <Link href={`/proizvod/${b.slug}`} className="hover:underline">
                        {b.name}
                      </Link>
                    </th>
                    <td className="px-5 py-4 text-muted">{b.audience}</td>
                    <td className="num px-5 py-4">{formatKg(v.grams)}</td>
                    <td className="num px-5 py-4">≈ {b.portions}</td>
                    <td className="num px-5 py-4 font-bold">
                      {formatMoney(b.price)}
                      {freeDeliveryThreshold !== null && b.price >= freeDeliveryThreshold ? (
                        <span className="ml-2 rounded-full bg-herb-soft px-2 py-0.5 text-[11px] text-herb">Dostava gratis*</span>
                      ) : null}
                    </td>
                    <td className="num px-5 py-4 font-semibold text-paprika">{v.savings > 0 ? `−${formatMoney(v.savings)}` : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {freeDeliveryThreshold !== null ? (
            <p className="border-t border-line px-5 py-3 text-xs text-muted">
              * Besplatna dostava od {formatMoney(freeDeliveryThreshold)} važi za zone navedene na stranici{" "}
              <Link href="/dostava" className="underline">
                Dostava
              </Link>
              .
            </p>
          ) : null}
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-[var(--radius-card)] bg-cream p-6 md:flex-row md:items-center">
          <div>
            <p className="text-lg font-bold">Radije birate sami?</p>
            <p className="text-muted">Sastavite korpu od pojedinačnih proizvoda — uz svaki stoji cena po kilogramu.</p>
          </div>
          <Link href="/prodavnica" className="btn btn-dark">
            Svi proizvodi <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </section>
    </>
  );
}
