import type { Metadata } from "next";
import { Clock, Mail, Phone } from "lucide-react";
import { PageIntro } from "@/components/layout/page-intro";
import { brand } from "@/config/brand";

export const metadata: Metadata = {
  title: "Kontakt",
  description: `Pozovite ili pišite ${brand.name} — porudžbine, pitanja o dostavi i proizvodima.`,
  alternates: { canonical: "/kontakt" },
};

export default function ContactPage() {
  return (
    <div className="container-x pt-8 pb-16 md:pt-12">
      <PageIntro eyebrow="Kontakt" title="Tu smo," accent="javite se">
        <p>Najbrže je telefonom — možete i poručiti preko telefona.</p>
      </PageIntro>
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        <a href={brand.contact.phoneHref} className="group rounded-[var(--radius-card)] bg-ink p-6 text-bone">
          <Phone className="size-6" aria-hidden />
          <p className="mt-6 text-sm text-bone/70">Telefon</p>
          <p className="num text-2xl font-extrabold group-hover:underline">{brand.contact.phone}</p>
        </a>
        <a href={`mailto:${brand.contact.email}`} className="group rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-line">
          <Mail className="size-6" aria-hidden />
          <p className="mt-6 text-sm text-muted">E-mail</p>
          <p className="text-xl font-bold break-all group-hover:underline">{brand.contact.email}</p>
        </a>
        <div className="rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-line">
          <Clock className="size-6" aria-hidden />
          <p className="mt-6 text-sm text-muted">Radno vreme</p>
          <p className="text-xl font-bold">{brand.contact.hours}</p>
        </div>
      </div>
      <section className="mt-10 rounded-[var(--radius-card)] bg-cream p-6 text-sm" aria-labelledby="company">
        <h2 id="company" className="font-bold">
          Podaci o prodavcu
        </h2>
        <dl className="mt-3 grid gap-x-8 gap-y-1 sm:grid-cols-[auto_1fr]">
          <dt className="text-muted">Naziv</dt>
          <dd>{brand.legal.companyName}</dd>
          <dt className="text-muted">Adresa</dt>
          <dd>{brand.legal.address}</dd>
          <dt className="text-muted">PIB</dt>
          <dd>{brand.legal.pib}</dd>
          <dt className="text-muted">Matični broj</dt>
          <dd>{brand.legal.maticniBroj}</dd>
          <dt className="text-muted">Veterinarski kontrolni broj</dt>
          <dd>{brand.legal.vetApproval}</dd>
        </dl>
      </section>
    </div>
  );
}
