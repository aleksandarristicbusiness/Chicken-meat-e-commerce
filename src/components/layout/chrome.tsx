import Link from "next/link";
import { Banknote, CreditCard, Mail, MapPin, Phone, Snowflake, Truck } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { brand } from "@/config/brand";
import { deliveryFrom, freeDeliveryThreshold, isTestMode, market } from "@/config/store";
import { formatMoney } from "@/lib/format";
import { cardPaymentsEnabled } from "@/lib/payments";
import { t } from "@/i18n/sr";

export function AnnouncementBar() {
  return (
    <div className="bg-ink text-bone">
      <div className="container-x flex h-9 items-center justify-center gap-6 text-[13px] font-semibold">
        {freeDeliveryThreshold !== null ? (
          <p className="flex items-center gap-1.5">
            <Truck className="size-4 text-paprika-soft" aria-hidden />
            Besplatna dostava za porudžbine od <span className="num">{formatMoney(freeDeliveryThreshold)}</span>
          </p>
        ) : null}
        <p className="hidden items-center gap-1.5 md:flex">
          <span aria-hidden className="text-bone/30">•</span>
          Poručite do {market.cutoffHour}h — isporuka sledećeg radnog dana
        </p>
        <p className="hidden items-center gap-1.5 lg:flex">
          <span aria-hidden className="text-bone/30">•</span>
          <Snowflake className="size-4 text-ice" aria-hidden />
          Hladan lanac 0–{market.coldChain.maxTempC} °C
        </p>
      </div>
    </div>
  );
}

export function TestModeBanner() {
  if (!isTestMode) return null;
  return (
    <div className="bg-amber-300 text-ink">
      <p className="container-x py-1.5 text-center text-xs font-semibold">
        TEST REŽIM — porudžbine se ne isporučuju, plaćanje je simulirano. Cene, uslovi dostave i podaci o firmi su privremeni (PLACEHOLDER).
      </p>
    </div>
  );
}

export function Footer() {
  const cards = cardPaymentsEnabled();
  return (
    <footer className="mt-auto bg-ink text-bone">
      <div className="container-x grid gap-10 py-14 md:grid-cols-12">
        <div className="md:col-span-4">
          <Logo tone="light" />
          <p className="mt-4 max-w-xs text-sm text-bone/70">{brand.tagline}</p>
          <ul className="mt-6 space-y-2 text-sm">
            <li>
              <a href={brand.contact.phoneHref} className="flex items-center gap-2 hover:underline">
                <Phone className="size-4 text-bone/60" aria-hidden /> {brand.contact.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${brand.contact.email}`} className="flex items-center gap-2 hover:underline">
                <Mail className="size-4 text-bone/60" aria-hidden /> {brand.contact.email}
              </a>
            </li>
            <li className="flex items-center gap-2 text-bone/70">
              <MapPin className="size-4 text-bone/60" aria-hidden /> {brand.contact.city} · {brand.contact.hours}
            </li>
          </ul>
        </div>

        <FooterCol
          title="Kupovina"
          links={[
            ["/prodavnica", "Svi proizvodi"],
            ["/paketi", "Paketi"],
            ["/prodavnica?kategorija=sveze", t.categories.sveze],
            ["/prodavnica?kategorija=cela", t.categories.cela],
            ["/prodavnica?kategorija=rostilj", t.categories.rostilj],
          ]}
        />
        <FooterCol
          title="Pomoć"
          links={[
            ["/dostava", "Dostava i plaćanje"],
            ["/dostava#pitanja", "Česta pitanja"],
            ["/kvalitet", "Naš kvalitet"],
            ["/kontakt", "Kontakt"],
          ]}
        />
        <FooterCol
          title="Pravno"
          links={[
            ["/uslovi", "Uslovi kupovine"],
            ["/privatnost", "Politika privatnosti"],
          ]}
        />

        <div className="md:col-span-2">
          <p className="eyebrow text-bone/50">Plaćanje</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li className="flex items-center gap-2">
              <Banknote className="size-4 text-bone/60" aria-hidden /> Pouzećem
            </li>
            {cards ? (
              <li className="flex items-center gap-2">
                <CreditCard className="size-4 text-bone/60" aria-hidden /> Platnom karticom{isTestMode ? " (test)" : ""}
              </li>
            ) : null}
          </ul>
          <p className="mt-4 text-xs text-bone/60">Dostava od {formatMoney(deliveryFrom)}</p>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-2 py-6 text-xs text-bone/55 md:flex-row md:justify-between">
          <p>
            © {brand.name} · {brand.legal.companyName} · {brand.legal.address} · PIB {brand.legal.pib} · MB {brand.legal.maticniBroj}
          </p>
          <p>{market.vatNote}</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <nav aria-label={title} className="md:col-span-2">
      <p className="eyebrow text-bone/50">{title}</p>
      <ul className="mt-3 space-y-2 text-sm">
        {links.map(([href, label]) => (
          <li key={href}>
            <Link href={href} className="text-bone/85 hover:text-bone hover:underline">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
