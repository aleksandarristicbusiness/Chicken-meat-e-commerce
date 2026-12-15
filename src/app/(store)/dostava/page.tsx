import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { PageIntro } from "@/components/layout/page-intro";
import { DeliveryEstimate } from "@/components/shop/delivery-estimate";
import { PostalChecker } from "@/components/shop/postal-checker";
import { brand } from "@/config/brand";
import { isTestMode, market } from "@/config/store";
import { formatMoney } from "@/lib/format";
import { cardPaymentsEnabled } from "@/lib/payments";

export const metadata: Metadata = {
  title: "Dostava i plaćanje",
  description: "Zone i cene dostave, termini, rok za poručivanje i načini plaćanja.",
  alternates: { canonical: "/dostava" },
};

const DAY_NAMES = ["nedelja", "ponedeljak", "utorak", "sreda", "četvrtak", "petak", "subota"];

function daysLabel(days: number[]) {
  const sorted = [...days].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7));
  const contiguous = sorted.every((d, i) => i === 0 || (sorted[i - 1] + 1) % 7 === d);
  return contiguous && sorted.length > 2 ? `${DAY_NAMES[sorted[0]]} – ${DAY_NAMES[sorted.at(-1)!]}` : sorted.map((d) => DAY_NAMES[d]).join(", ");
}

export default function DeliveryPage() {
  const cards = cardPaymentsEnabled();
  const faq: [string, React.ReactNode][] = [
    [
      "Kada stiže porudžbina?",
      <>
        Porudžbine primljene do {market.cutoffHour}:00 isporučujemo sledećeg dana isporuke; kasnije porudžbine — dan posle. Isporuka je {daysLabel(market.deliveryDays)}, a dan i termin birate pri poručivanju.
      </>,
    ],
    [
      "Kako je meso zaštićeno tokom dostave?",
      <>Meso putuje rashlađeno, na 0–{market.coldChain.maxTempC} °C. Po prijemu ga odmah stavite u frižider. Detalji pakovanja: <em>PLACEHOLDER</em>.</>,
    ],
    [
      "Da li težina može da odstupa?",
      <>Filei, bataci i ostali komadi pakuju se na deklarisanu masu. Kod cele piletine masa je približna (označeno sa „≈“), a cena pakovanja je fiksna kako je prikazana.</>,
    ],
    [
      "Šta ako nisam kod kuće?",
      <>Kontaktiraćemo vas na broj iz porudžbine da dogovorimo novi termin. Sveže meso ne ostavljamo ispred vrata. <em>PLACEHOLDER — potvrditi proceduru.</em></>,
    ],
    [
      "Šta ako proizvod nije u redu?",
      <>
        Pozovite nas na {brand.contact.phone} istog dana. Politika zamene/povrata novca: <em>PLACEHOLDER</em>. Zakonska prava potrošača opisana su u{" "}
        <Link href="/uslovi" className="underline">
          uslovima kupovine
        </Link>
        .
      </>,
    ],
    ["Da li moram da napravim nalog?", <>Ne. Poručujete kao gost — potrebni su samo ime, telefon i adresa.</>],
  ];

  return (
    <div className="container-x pt-8 pb-16 md:pt-12">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7">
          <PageIntro eyebrow="Dostava i plaćanje" title="Jasno," accent="pre nego što poručite">
            <p>Cena dostave zavisi od zone i prikazuje se pre potvrde porudžbine. Nema skrivenih troškova.</p>
          </PageIntro>
        </div>
        <div className="space-y-4 lg:col-span-5">
          <DeliveryEstimate className="rounded-2xl bg-white p-4 ring-1 ring-line" />
          <div className="rounded-2xl bg-cream p-5">
            <p className="mb-3 font-bold">Da li dostavljate kod mene?</p>
            <PostalChecker />
          </div>
        </div>
      </div>

      {isTestMode ? (
        <p className="mt-8 rounded-xl bg-amber-100 px-4 py-2 text-sm text-amber-950">
          TEST: zone, cene, termini i rok za poručivanje su PLACEHOLDER vrednosti iz src/config/store.ts.
        </p>
      ) : null}

      <section className="mt-12" aria-labelledby="zones">
        <h2 id="zones" className="display text-4xl">
          Zone i cene
        </h2>
        <div className="mt-6 overflow-x-auto rounded-[var(--radius-card)] bg-white ring-1 ring-line">
          <table className="w-full min-w-[32rem] text-left text-sm">
            <thead className="border-b border-line text-muted">
              <tr>
                <th className="p-4 font-semibold">Zona</th>
                <th className="p-4 font-semibold">Poštanski brojevi</th>
                <th className="p-4 font-semibold">Dostava</th>
                <th className="p-4 font-semibold">Besplatna od</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {market.zones.map((z) => (
                <tr key={z.id}>
                  <td className="p-4 font-semibold">{z.label}</td>
                  <td className="num p-4 text-muted">{z.postalPrefixes.map((p) => `${p}xx`).join(", ")}</td>
                  <td className="num p-4">{formatMoney(z.fee)}</td>
                  <td className="num p-4 font-semibold text-herb">{z.freeFrom !== null && market.freeDelivery.enabled ? formatMoney(z.freeFrom) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-muted">Minimalna vrednost porudžbine: {formatMoney(market.minOrder)}.</p>
      </section>

      <section className="mt-12 grid gap-4 md:grid-cols-3" aria-label="Termini i plaćanje">
        <div className="rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-line">
          <h2 className="font-bold">Rok za poručivanje</h2>
          <p className="num mt-2 text-3xl font-extrabold">do {market.cutoffHour}:00</p>
          <p className="mt-1 text-sm text-muted">za isporuku sledećeg dana isporuke</p>
        </div>
        <div className="rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-line">
          <h2 className="font-bold">Termini isporuke</h2>
          <ul className="num mt-2 space-y-1 font-semibold">
            {market.slots.map((s) => (
              <li key={s.id}>{s.label}</li>
            ))}
          </ul>
          <p className="mt-1 text-sm text-muted capitalize">{daysLabel(market.deliveryDays)}</p>
        </div>
        <div className="rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-line">
          <h2 className="font-bold">Plaćanje</h2>
          <ul className="mt-2 space-y-1 text-sm">
            <li>
              <strong>Pouzećem</strong> — gotovinom kuriru
            </li>
            {cards ? (
              <li>
                <strong>Platnom karticom</strong> — na sigurnoj stranici banke{isTestMode ? " (test)" : ""}
              </li>
            ) : null}
          </ul>
        </div>
      </section>

      <section id="pitanja" className="mt-16 scroll-mt-24" aria-labelledby="faq">
        <h2 id="faq" className="display text-4xl">
          Česta pitanja
        </h2>
        <div className="mt-6 divide-y divide-line rounded-[var(--radius-card)] bg-white ring-1 ring-line">
          {faq.map(([q, a]) => (
            <details key={q} className="group px-5">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold [&::-webkit-details-marker]:hidden">
                {q}
                <ChevronDown className="size-4 shrink-0 transition-transform group-open:rotate-180" aria-hidden />
              </summary>
              <div className="pb-5 text-ink-3">{a}</div>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
