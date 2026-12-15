import type { Metadata } from "next";
import { PageIntro, Placeholder } from "@/components/layout/page-intro";
import { brand } from "@/config/brand";
import { market } from "@/config/store";
import { formatMoney } from "@/lib/format";

export const metadata: Metadata = {
  title: "Uslovi kupovine",
  alternates: { canonical: "/uslovi" },
};

export default function TermsPage() {
  return (
    <div className="container-x pt-8 pb-16 md:pt-12">
      <PageIntro eyebrow="Pravno" title="Uslovi kupovine" />
      <p className="mt-6 max-w-3xl rounded-xl bg-amber-100 px-4 py-3 text-sm text-amber-950">
        NACRT — ovaj tekst je struktura za pravnika, a ne pravni savet. Pre objavljivanja mora biti usklađen sa Zakonom o zaštiti potrošača i Zakonom o
        trgovini Republike Srbije i dopunjen stvarnim podacima prodavca.
      </p>
      <div className="prose-legal mt-10 max-w-3xl space-y-8">
        <section>
          <h2>1. Prodavac</h2>
          <p>
            {brand.legal.companyName}, {brand.legal.address}, PIB {brand.legal.pib}, MB {brand.legal.maticniBroj}. Kontakt: {brand.contact.phone},{" "}
            {brand.contact.email}.
          </p>
        </section>
        <section>
          <h2>2. Porudžbina i ugovor</h2>
          <p>
            Ugovor je zaključen kada potvrdite porudžbinu klikom na dugme „Poruči“ (porudžbina sa obavezom plaćanja). Cene su izražene u dinarima sa PDV-om.
            Minimalna vrednost porudžbine je {formatMoney(market.minOrder)}. <Placeholder>Postupak potvrde i otkazivanja porudžbine od strane prodavca.</Placeholder>
          </p>
        </section>
        <section>
          <h2>3. Cena i masa</h2>
          <p>
            Za komade sa približnom masom (označeno „≈“) cena pakovanja je fiksna kako je prikazana pri poručivanju. <Placeholder>Potvrditi pravilo o odstupanju mase.</Placeholder>
          </p>
        </section>
        <section>
          <h2>4. Dostava</h2>
          <p>
            Dostava se obavlja u zonama i po cenama navedenim na stranici „Dostava i plaćanje“. Rizik prelazi na kupca predajom pošiljke.{" "}
            <Placeholder>Dostavna služba, postupak pri nemogućnosti uručenja.</Placeholder>
          </p>
        </section>
        <section>
          <h2>5. Plaćanje</h2>
          <p>
            Pouzećem (gotovinom pri preuzimanju) i, kada je omogućeno, platnim karticama preko sigurne stranice banke. Podaci o kartici se ne čuvaju na našem
            sajtu. <Placeholder>Naziv banke / platnog procesora i obavezni logotipi kartica.</Placeholder>
          </p>
        </section>
        <section>
          <h2>6. Odustanak od ugovora</h2>
          <p>
            Prema Zakonu o zaštiti potrošača, pravo na odustanak od ugovora zaključenog na daljinu ne odnosi se na robu koja je podložna brzom kvarenju, što
            uključuje sveže meso. <Placeholder>Pravnik da potvrdi tačnu formulaciju i član zakona.</Placeholder>
          </p>
        </section>
        <section>
          <h2>7. Saobraznost i reklamacije</h2>
          <p>
            Reklamaciju možete izjaviti telefonom ili e-poštom, uz broj porudžbine i fotografiju proizvoda i etikete. Odgovor na reklamaciju dajemo u zakonskom
            roku. <Placeholder>Rokovi, adresa za reklamacije, način rešavanja (zamena/povraćaj novca).</Placeholder>
          </p>
        </section>
        <section>
          <h2>8. Rešavanje sporova</h2>
          <p>
            <Placeholder>Vansudsko rešavanje potrošačkih sporova — tela i kontakt prema važećim propisima.</Placeholder>
          </p>
        </section>
      </div>
    </div>
  );
}
