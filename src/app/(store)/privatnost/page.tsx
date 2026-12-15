import type { Metadata } from "next";
import { PageIntro, Placeholder } from "@/components/layout/page-intro";
import { brand } from "@/config/brand";

export const metadata: Metadata = {
  title: "Politika privatnosti",
  alternates: { canonical: "/privatnost" },
};

export default function PrivacyPage() {
  return (
    <div className="container-x pt-8 pb-16 md:pt-12">
      <PageIntro eyebrow="Pravno" title="Politika privatnosti" />
      <p className="mt-6 max-w-3xl rounded-xl bg-amber-100 px-4 py-3 text-sm text-amber-950">
        NACRT — uskladiti sa Zakonom o zaštiti podataka o ličnosti (ZZPL) pre objavljivanja.
      </p>
      <div className="prose-legal mt-10 max-w-3xl space-y-8">
        <section>
          <h2>Rukovalac</h2>
          <p>
            {brand.legal.companyName}, {brand.legal.address}. Kontakt za pitanja o podacima: {brand.contact.email}.
          </p>
        </section>
        <section>
          <h2>Koje podatke prikupljamo i zašto</h2>
          <p>
            Ime i prezime, broj telefona, adresu i (opciono) e-mail — isključivo radi izvršenja porudžbine i isporuke. Pravni osnov: izvršenje ugovora. Ne
            tražimo registraciju i ne pravimo korisnički profil.
          </p>
        </section>
        <section>
          <h2>Podaci sačuvani na vašem uređaju</h2>
          <p>
            Sadržaj korpe i podaci za isporuku iz prethodne porudžbine čuvaju se u lokalnoj memoriji vašeg pregledača (localStorage), kako biste brže poručili
            sledeći put. Možete ih obrisati brisanjem podataka sajta u pregledaču. Sajt trenutno ne koristi kolačiće za praćenje ili oglašavanje.
          </p>
        </section>
        <section>
          <h2>Kome prosleđujemo podatke</h2>
          <p>
            <Placeholder>Dostavna služba, banka/platni procesor (samo pri plaćanju karticom), hosting provajder.</Placeholder>
          </p>
        </section>
        <section>
          <h2>Koliko dugo čuvamo podatke</h2>
          <p>
            <Placeholder>Rok čuvanja podataka o porudžbinama (računovodstveni propisi).</Placeholder>
          </p>
        </section>
        <section>
          <h2>Vaša prava</h2>
          <p>
            Pravo na pristup, ispravku, brisanje, ograničenje obrade i prigovor, kao i pravo na pritužbu Povereniku za informacije od javnog značaja i zaštitu
            podataka o ličnosti.
          </p>
        </section>
      </div>
    </div>
  );
}
