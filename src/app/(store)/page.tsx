import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Banknote, CalendarCheck, ClipboardList, Phone, Snowflake, Star, Truck } from "lucide-react";
import { HeroBuyBox } from "@/components/home/hero-buy-box";
import { BundleCard } from "@/components/product/bundle-card";
import { ProductCard } from "@/components/product/product-card";
import { Countdown } from "@/components/shop/countdown";
import { DeliveryEstimate } from "@/components/shop/delivery-estimate";
import { PostalChecker } from "@/components/shop/postal-checker";
import { TrustIcon } from "@/components/ui/trust-icon";
import { brand } from "@/config/brand";
import { deliveryFrom, freeDeliveryThreshold, isTestMode, market } from "@/config/store";
import { getCatalog } from "@/lib/catalog";
import { visibleCampaigns, visibleReviews, visibleTrustPoints } from "@/lib/content";
import { formatMoney } from "@/lib/format";
import { bundleValue } from "@/lib/pricing";

const cities = [...new Set(market.zones.map((z) => z.label.split(" – ")[0]))];

export default async function HomePage() {
  const catalog = await getCatalog();
  const bestsellers = catalog.products
    .filter((p) => p.bestseller && p.availability !== "out_of_stock")
    .sort((a, b) => a.rank - b.rank)
    .slice(0, 4);
  const bundles = catalog.bundles.filter((b) => b.availability !== "out_of_stock").sort((a, b) => a.rank - b.rank);
  const heroProduct = bestsellers[0];
  const trust = visibleTrustPoints();
  const campaigns = visibleCampaigns();
  const reviews = visibleReviews();
  const offerProducts = catalog.products.filter((p) => p.variants.some((v) => v.compareAtPrice));
  const bestBundleSaving = Math.max(0, ...bundles.map((b) => bundleValue(catalog, b).savings));

  return (
    <>
      {/* C — HERO */}
      <section className="relative overflow-hidden bg-ink text-bone" aria-labelledby="hero-title">
        <div className="grid lg:mx-auto lg:min-h-[min(46rem,calc(100dvh-7rem))] lg:max-w-[84rem] lg:grid-cols-12 lg:gap-10 lg:px-8">
          <div className="relative aspect-[5/4] sm:aspect-[16/9] lg:order-2 lg:col-span-7 lg:my-8 lg:aspect-auto lg:overflow-hidden lg:rounded-[2rem]">
            <Image
              src="/images/photos/hero-whole-raw.jpg"
              alt="Sveža cela piletina na dasci za sečenje"
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(min-width: 1024px) 55vw, 100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/10 to-transparent lg:hidden" aria-hidden />
            {heroProduct ? (
              <div className="absolute bottom-6 left-6 hidden lg:block">
                <HeroBuyBox productId={heroProduct.id} />
              </div>
            ) : null}
          </div>

          <div className="container-x relative -mt-16 flex flex-col justify-center pb-10 lg:order-1 lg:col-span-5 lg:mt-0 lg:px-0 lg:py-16">
            <p className="eyebrow text-paprika-soft">Online mesara · dostava {cities.join(" i ")}</p>
            <h1 id="hero-title" className="display mt-3 text-[3.1rem] leading-[0.88] sm:text-7xl xl:text-[5.6rem]">
              Sveža piletina.
              <span className="accent mt-1 block text-[0.62em] leading-none normal-case text-paprika-soft">bez odlaska u mesaru</span>
            </h1>
            <p className="mt-5 max-w-md text-base text-bone/80 sm:text-lg">
              Pileći file, batak, cela piletina i marinirano za roštilj — pakovano za vašu porudžbinu i dostavljeno u hladnom lancu. Plaćate pouzećem.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href="/prodavnica" className="btn btn-primary min-h-13 px-8 text-base">
                Kupi odmah <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link href="#kategorije" className="btn btn-outline-light min-h-13 px-7 text-base">
                Istraži proizvode
              </Link>
            </div>
            <ul className="mt-8 grid grid-cols-3 gap-3 border-t border-white/10 pt-6 text-xs sm:text-sm">
              <li className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-2">
                <Snowflake className="size-5 text-ice" aria-hidden />
                <span>
                  Hladan lanac <strong className="block font-semibold sm:inline">0–{market.coldChain.maxTempC} °C</strong>
                </span>
              </li>
              <li className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-2">
                <Truck className="size-5 text-paprika-soft" aria-hidden />
                <span>
                  Do {market.cutoffHour}h, <strong className="block font-semibold sm:inline">isporuka sledećeg dana</strong>
                </span>
              </li>
              <li className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-2">
                <Banknote className="size-5 text-herb-soft" aria-hidden />
                <span>
                  Plaćanje <strong className="block font-semibold sm:inline">pouzećem</strong>
                </span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Category rail */}
      <section id="kategorije" className="scroll-mt-24 border-b border-line bg-bone" aria-label="Kategorije">
        <div className="container-x no-scrollbar flex gap-3 overflow-x-auto py-5 md:grid md:grid-cols-2 md:overflow-visible lg:grid-cols-4">
          {catalog.categories.map((c) => (
            <Link key={c.id} href={`/prodavnica?kategorija=${c.id}`} className="group flex min-w-[13.5rem] items-center md:min-w-0 gap-3 rounded-2xl bg-white p-2 pr-4 ring-1 ring-line transition hover:ring-ink/30">
              <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-cream">
                <Image src={c.image} alt="" fill sizes="56px" className="object-cover" />
              </span>
              <span className="min-w-0">
                <span className="block font-bold leading-tight">{c.name}</span>
                <span className="block truncate text-xs text-muted">{c.short}</span>
              </span>
            </Link>
          ))}
          <Link href="/paketi" className="group flex min-w-[13.5rem] items-center md:min-w-0 gap-3 rounded-2xl bg-ink p-2 pr-4 text-bone transition hover:bg-ink-2">
            <span className="relative size-14 shrink-0 overflow-hidden rounded-xl">
              <Image src="/images/photos/family-4.jpg" alt="" fill sizes="56px" className="object-cover" />
            </span>
            <span>
              <span className="block font-bold leading-tight">Paketi</span>
              <span className="block text-xs text-bone/70">{bestBundleSaving > 0 ? `Uštedite do ${formatMoney(bestBundleSaving)}` : "Sve za nedelju dana"}</span>
            </span>
          </Link>
        </div>
      </section>

      {/* D — BESTSELLERS */}
      <section className="py-14 md:py-20" aria-labelledby="best-title">
        <div className="container-x">
          <SectionHead eyebrow="Najčešće u korpi" title="Najprodavanije" id="best-title" href="/prodavnica?sort=popularno" link="Svi proizvodi" />
          <div className="mt-8 grid gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
            {bestsellers.map((p, i) => (
              <ProductCard key={p.id} product={p} eager={i < 2} />
            ))}
          </div>
        </div>
      </section>

      {/* E — BUNDLES */}
      <section className="bg-cream py-14 md:py-20" aria-labelledby="bundles-title">
        <div className="container-x">
          <SectionHead
            eyebrow="Više za manje"
            title={
              <>
                Paketi za <span className="accent normal-case">celu nedelju</span>
              </>
            }
            id="bundles-title"
            href="/paketi"
            link="Svi paketi"
            text="Sastavljeni od naših najtraženijih proizvoda. Ušteda je izračunata u odnosu na pojedinačne cene istih proizvoda."
          />
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {bundles.map((b) => (
              <BundleCard key={b.id} bundle={b} featured={b.id === "porodicni-paket"} />
            ))}
          </div>
        </div>
      </section>

      {/* F — WHY US */}
      {trust.length ? (
        <section className="py-14 md:py-20" aria-labelledby="why-title">
          <div className="container-x grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="eyebrow text-paprika">Zašto {brand.name}</p>
              <h2 id="why-title" className="display mt-2 text-4xl md:text-5xl">
                Znate šta jedete. <span className="accent normal-case">I odakle je.</span>
              </h2>
              <p className="mt-4 text-muted">Bez nejasnih obećanja — konkretni standardi koje možete proveriti na svakom pakovanju.</p>
              <div className="relative mt-6 aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] max-lg:hidden">
                <Image src="/images/photos/butcher-hands.jpg" alt="Ručna obrada sveže piletine" fill sizes="30vw" className="object-cover" />
              </div>
              <Link href="/kvalitet" className="btn btn-outline mt-6">
                Više o kvalitetu <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
            <ul className="grid gap-px overflow-hidden rounded-[var(--radius-card)] bg-line ring-1 ring-line sm:grid-cols-2 lg:col-span-8">
              {trust.map((p) => (
                <li key={p.id} className="relative bg-white p-6">
                  <span className="grid size-11 place-items-center rounded-full bg-herb-soft text-herb">
                    <TrustIcon icon={p.icon} className="size-5" />
                  </span>
                  <h3 className="mt-4 text-lg font-bold">{p.title}</h3>
                  <p className="mt-1.5 text-sm text-muted">{p.text}</p>
                  {!p.confirmed ? <span className="absolute top-4 right-4 rounded bg-amber-200 px-1.5 py-0.5 text-[10px] font-bold text-ink">POTVRDITI</span> : null}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* G — SPECIAL OFFERS (genuine only) */}
      {campaigns.length || offerProducts.length ? (
        <section className="py-4 md:py-6" aria-labelledby="offers-title">
          <div className="container-x">
            <h2 id="offers-title" className="sr-only">
              Aktuelne ponude
            </h2>
            <div className="grid gap-5 lg:grid-cols-2">
              {campaigns.map((c) => (
                <article key={c.id} className="relative overflow-hidden rounded-[var(--radius-card)] bg-paprika text-white">
                  <div className="grid sm:grid-cols-5">
                    <div className="relative aspect-[16/9] sm:col-span-2 sm:aspect-auto">
                      <Image src="/images/photos/skewers-grill.jpg" alt="" fill sizes="(min-width: 640px) 25vw, 100vw" className="object-cover" />
                    </div>
                    <div className="flex flex-col gap-4 p-6 sm:col-span-3">
                      <div>
                        {c.example ? <span className="mb-2 inline-block rounded bg-amber-200 px-1.5 py-0.5 text-[10px] font-bold text-ink">PRIMER</span> : null}
                        <p className="eyebrow text-white/80">Akcija ograničenog trajanja</p>
                        <h3 className="display mt-1 text-3xl">{c.title}</h3>
                        <p className="mt-2 text-sm text-white/85">{c.text}</p>
                      </div>
                      {c.endsAt ? <Countdown endsAt={c.endsAt} onDark /> : null}
                      <Link href={c.href} className="btn mt-auto self-start bg-white text-ink hover:bg-bone">
                        {c.cta} <ArrowRight className="size-4" aria-hidden />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
              {freeDeliveryThreshold !== null ? (
                <article className="flex flex-col justify-between gap-6 rounded-[var(--radius-card)] bg-ink p-6 text-bone md:p-8">
                  <div>
                    <p className="eyebrow text-paprika-soft">Stalna pogodnost</p>
                    <h3 className="display mt-1 text-3xl md:text-4xl">
                      Besplatna dostava <span className="accent normal-case">od {formatMoney(freeDeliveryThreshold)}</span>
                    </h3>
                    <p className="mt-2 max-w-md text-sm text-bone/75">
                      Važi za {market.zones.filter((z) => z.freeFrom === freeDeliveryThreshold).map((z) => z.label).join(", ")}. Ostale zone: prema cenovniku dostave.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <Link href="/paketi" className="btn btn-primary">
                      Paketi koji to ostvaruju
                    </Link>
                    <Link href="/dostava" className="btn btn-outline-light">
                      Uslovi dostave
                    </Link>
                  </div>
                </article>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {/* H — REVIEWS (real only; labelled examples in test mode) */}
      {reviews.items.length ? (
        <section className="py-14 md:py-20" aria-labelledby="reviews-title">
          <div className="container-x">
            <SectionHead eyebrow="Utisci kupaca" title="Šta kažu naši kupci" id="reviews-title" />
            {reviews.examples ? (
              <p className="mt-3 inline-block rounded bg-amber-200 px-2 py-1 text-xs font-bold text-ink">
                PRIMER — test režim. U produkciji se prikazuju samo stvarne recenzije; sekcija je skrivena dok ih nema.
              </p>
            ) : null}
            <ul className="no-scrollbar mt-8 flex snap-x gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-3 md:overflow-visible">
              {reviews.items.map((r) => (
                <li key={r.id} className="card flex min-w-[80%] snap-start flex-col gap-4 p-6 sm:min-w-[22rem] md:min-w-0">
                  <div className="flex gap-0.5 text-paprika" aria-label={`Ocena ${r.rating} od 5`}>
                    {Array.from({ length: 5 }, (_, i) => (
                      <Star key={i} className={`size-4 ${i < r.rating ? "fill-current" : "opacity-25"}`} aria-hidden />
                    ))}
                  </div>
                  <blockquote className="flex-1 text-[1.05rem] leading-relaxed">“{r.text}”</blockquote>
                  <p className="text-sm">
                    <strong>{r.name}</strong> <span className="text-muted">· {r.city}</span>
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* I — DELIVERY */}
      <section className="bg-cream py-14 md:py-20" aria-labelledby="delivery-title">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow text-paprika">Kako funkcioniše</p>
            <h2 id="delivery-title" className="display mt-2 text-4xl md:text-5xl">
              Od porudžbine <span className="accent normal-case">do frižidera</span>
            </h2>
            <DeliveryEstimate className="mt-6" />
            <div className="mt-6 rounded-2xl bg-white p-5 ring-1 ring-line">
              <p className="mb-3 font-bold">Da li dostavljamo na vašu adresu?</p>
              <PostalChecker />
            </div>
          </div>
          <ol className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {[
              { icon: ClipboardList, title: "Poručite online", text: `Izaberite proizvode i pakovanje. Minimalna porudžbina ${formatMoney(market.minOrder)}.` },
              { icon: CalendarCheck, title: "Izaberite termin", text: `Porudžbine do ${market.cutoffHour}h isporučujemo sledećeg dana isporuke, u terminu koji vam odgovara.` },
              { icon: Snowflake, title: "Pakujemo hladno", text: `Spremamo vašu porudžbinu i čuvamo je na 0–${market.coldChain.maxTempC} °C do isporuke.` },
              { icon: Banknote, title: "Platite na vratima", text: `Gotovinom pri preuzimanju. Dostava od ${formatMoney(deliveryFrom)}${freeDeliveryThreshold !== null ? `, besplatna od ${formatMoney(freeDeliveryThreshold)}` : ""}.` },
            ].map((s, i) => (
              <li key={s.title} className="rounded-2xl bg-white p-6 ring-1 ring-line">
                <div className="flex items-center justify-between">
                  <s.icon className="size-6 text-paprika" aria-hidden strokeWidth={1.75} />
                  <span className="ticket text-sm text-muted">0{i + 1}</span>
                </div>
                <h3 className="mt-4 text-lg font-bold">{s.title}</h3>
                <p className="mt-1 text-sm text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* J — FINAL CTA */}
      <section className="relative overflow-hidden bg-ink text-bone" aria-labelledby="final-title">
        <Image src="/images/photos/lifestyle-roast-skillet.jpg" alt="" fill sizes="100vw" className="object-cover opacity-35" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/30" aria-hidden />
        <div className="container-x relative py-20 md:py-28">
          <h2 id="final-title" className="display max-w-2xl text-5xl md:text-7xl">
            Večera za sutra? <span className="accent block normal-case text-paprika-soft">Sredite je za 2 minuta.</span>
          </h2>
          <p className="mt-5 max-w-lg text-bone/80">Poručite do {market.cutoffHour}h i sveža piletina stiže sledećeg dana isporuke. Plaćate tek kada preuzmete.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/prodavnica" className="btn btn-primary min-h-13 px-8 text-base">
              Kupi odmah <ArrowRight className="size-4" aria-hidden />
            </Link>
            <a href={brand.contact.phoneHref} className="btn btn-outline-light min-h-13 px-7 text-base">
              <Phone className="size-4" aria-hidden /> Poručite telefonom
            </a>
          </div>
          {isTestMode ? <p className="mt-6 text-xs text-bone/50">Fotografije su privremene (licenca Unsplash) — zameniti sopstvenim fotografijama proizvoda.</p> : null}
        </div>
      </section>
    </>
  );
}

function SectionHead({
  eyebrow,
  title,
  id,
  href,
  link,
  text,
}: {
  eyebrow: string;
  title: React.ReactNode;
  id: string;
  href?: string;
  link?: string;
  text?: string;
}) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <p className="eyebrow text-paprika">{eyebrow}</p>
        <h2 id={id} className="display mt-2 text-4xl md:text-5xl">
          {title}
        </h2>
        {text ? <p className="mt-3 text-muted">{text}</p> : null}
      </div>
      {href && link ? (
        <Link href={href} className="group inline-flex items-center gap-1.5 font-semibold whitespace-nowrap underline-offset-4 hover:underline">
          {link} <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </Link>
      ) : null}
    </div>
  );
}
