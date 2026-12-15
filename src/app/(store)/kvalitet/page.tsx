import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageIntro } from "@/components/layout/page-intro";
import { TrustIcon } from "@/components/ui/trust-icon";
import { brand } from "@/config/brand";
import { isTestMode, market } from "@/config/store";
import { visibleTrustPoints } from "@/lib/content";

export const metadata: Metadata = {
  title: "Naš kvalitet",
  description: "Kako biramo, čuvamo i isporučujemo piletinu: hladan lanac, sledljivost i transparentno poreklo.",
  alternates: { canonical: "/kvalitet" },
};

const steps = [
  { title: "Farma i klanica", text: "Piletina iz registrovanih domaćih objekata. Naziv i lokacija: PLACEHOLDER." },
  { title: "Rasecanje i pakovanje", text: "Komadi se seku i pakuju u odobrenom objektu, sa deklaracijom, brojem serije i rokom upotrebe." },
  { title: `Hlađenje 0–${market.coldChain.maxTempC} °C`, text: "Meso se do isporuke čuva rashlađeno. Način praćenja temperature: PLACEHOLDER." },
  { title: "Hladna dostava", text: "Isporuka u terminu koji birate, u rashlađenom vozilu ili izolovanoj ambalaži: PLACEHOLDER." },
];

export default function QualityPage() {
  const points = visibleTrustPoints();
  return (
    <>
      <div className="container-x grid items-end gap-10 pt-8 pb-12 md:pt-12 lg:grid-cols-2">
        <PageIntro eyebrow="Naš kvalitet" title="Šta znači" accent="sveže kod nas">
          <p>Ne pišemo „premium“ ako to ne možemo da pokažemo. Ovo su pravila koja važe za svako pakovanje — i dokazi koje dobijate uz njega.</p>
        </PageIntro>
        <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] bg-cream">
          <Image src="/images/photos/butcher-hands.jpg" alt="Rasecanje sveže piletine" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" loading="eager" fetchPriority="high" />
        </div>
      </div>

      {isTestMode && points.some((p) => !p.confirmed) ? (
        <div className="container-x">
          <p className="rounded-xl bg-amber-100 px-4 py-2 text-sm text-amber-950">
            TEST: tvrdnje označene „POTVRDITI“ moraju potvrditi vlasnici pre objavljivanja. U produkciji se nepotvrđene tvrdnje ne prikazuju.
          </p>
        </div>
      ) : null}

      <section className="container-x py-12" aria-labelledby="standards">
        <h2 id="standards" className="display text-4xl md:text-5xl">
          Naši standardi
        </h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {points.map((p) => (
            <li key={p.id} className="rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-line">
              <div className="flex items-start justify-between">
                <span className="grid size-12 place-items-center rounded-2xl bg-cream">
                  <TrustIcon icon={p.icon} />
                </span>
                {!p.confirmed ? <span className="rounded bg-amber-200 px-1.5 py-0.5 text-[10px] font-bold text-amber-950">POTVRDITI</span> : null}
              </div>
              <h3 className="mt-4 text-lg font-bold">{p.title}</h3>
              <p className="mt-1 text-sm text-ink-3">{p.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-ink py-16 text-bone" aria-labelledby="path">
        <div className="container-x">
          <h2 id="path" className="display text-4xl md:text-5xl">
            Put od farme <span className="accent normal-case">do vašeg frižidera</span>
          </h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.title} className="border-t border-white/15 pt-5">
                <span className="num text-sm text-bone/50">0{i + 1}</span>
                <h3 className="mt-2 text-lg font-bold">{s.title}</h3>
                <p className="mt-1 text-sm text-bone/75">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-x py-16">
        <div className="grid gap-6 rounded-[var(--radius-card)] bg-cream p-8 md:grid-cols-[1fr_auto] md:items-center md:p-10">
          <div>
            <h2 className="display text-3xl md:text-4xl">Imate pitanje o poreklu ili roku upotrebe?</h2>
            <p className="mt-2 text-ink-3">
              Pozovite {brand.contact.phone} ({brand.contact.hours}) — odgovaramo na osnovu broja serije sa etikete.
            </p>
          </div>
          <Link href="/prodavnica" className="btn btn-primary">
            Pogledaj proizvode <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </section>
    </>
  );
}
