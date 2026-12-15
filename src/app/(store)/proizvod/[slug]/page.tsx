import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { BundleCard } from "@/components/product/bundle-card";
import { BuyBox } from "@/components/product/buy-box";
import { Gallery } from "@/components/product/gallery";
import { ProductCard } from "@/components/product/product-card";
import { LabelBadges } from "@/components/ui/atoms";
import { brand } from "@/config/brand";
import { deliveryFrom, freeDeliveryThreshold, market } from "@/config/store";
import { getCatalog } from "@/lib/catalog";
import { formatKg, formatMoney } from "@/lib/format";
import { bundleContents, bundleValue } from "@/lib/pricing";
import { relatedProducts } from "@/lib/recommend";
import type { Bundle, Catalog, Product } from "@/lib/types";
import { t } from "@/i18n/sr";

export async function generateStaticParams() {
  const c = await getCatalog();
  return [...c.products.map((p) => ({ slug: p.slug })), ...c.bundles.map((b) => ({ slug: b.slug }))];
}

async function find(slug: string): Promise<{ catalog: Catalog; product?: Product; bundle?: Bundle }> {
  const catalog = await getCatalog();
  return {
    catalog,
    product: catalog.products.find((p) => p.slug === slug),
    bundle: catalog.bundles.find((b) => b.slug === slug),
  };
}

export async function generateMetadata({ params }: PageProps<"/proizvod/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { product, bundle } = await find(slug);
  const item = product ?? bundle;
  if (!item) return {};
  const img = product ? product.images[0].src : bundle!.image.src;
  return {
    title: item.name,
    description: `${item.short} Dostava u hladnom lancu, plaćanje pouzećem.`,
    alternates: { canonical: `/proizvod/${item.slug}` },
    openGraph: { title: `${item.name} · ${brand.name}`, description: item.short, images: [img] },
  };
}

export default function ProductPage({ params }: PageProps<"/proizvod/[slug]">) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductView params={params} />
    </Suspense>
  );
}

function ProductSkeleton() {
  return (
    <div className="container-x grid gap-8 pt-6 pb-16 lg:grid-cols-12 lg:gap-12" aria-hidden>
      <div className="aspect-square animate-pulse rounded-[var(--radius-card)] bg-cream lg:col-span-7" />
      <div className="space-y-4 lg:col-span-5">
        <div className="h-12 w-3/4 animate-pulse rounded-xl bg-cream" />
        <div className="h-6 w-1/2 animate-pulse rounded-xl bg-cream" />
        <div className="h-40 animate-pulse rounded-2xl bg-cream" />
      </div>
    </div>
  );
}

async function ProductView({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { catalog, product, bundle } = await find(slug);
  if (!product && !bundle) notFound();

  const name = (product ?? bundle)!.name;
  const short = (product ?? bundle)!.short;
  const labels = (product ?? bundle)!.labels;
  const images = product ? product.images : [bundle!.image];
  const crumbCat = product ? { href: `/prodavnica?kategorija=${product.category}`, label: t.categories[product.category] } : { href: "/paketi", label: "Paketi" };
  const contents = bundle ? bundleContents(catalog, bundle) : [];
  const related = product ? relatedProducts(catalog, product, 4) : catalog.products.filter((p) => p.bestseller).slice(0, 4);
  const bundlesWith = product
    ? catalog.bundles.filter((b) => b.availability !== "out_of_stock" && b.items.some((i) => i.productId === product.id))
    : catalog.bundles.filter((b) => b.id !== bundle!.id && b.availability !== "out_of_stock").slice(0, 2);

  const jsonLd = buildJsonLd(catalog, product, bundle);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <nav aria-label="Putanja" className="container-x pt-4 text-sm text-muted max-sm:hidden">
        <ol className="flex items-center gap-1.5">
          <li>
            <Link href="/prodavnica" className="hover:text-ink hover:underline">
              Prodavnica
            </Link>
          </li>
          <ChevronRight className="size-3.5" aria-hidden />
          <li>
            <Link href={crumbCat.href} className="hover:text-ink hover:underline">
              {crumbCat.label}
            </Link>
          </li>
          <ChevronRight className="size-3.5" aria-hidden />
          <li aria-current="page" className="text-ink">
            {name}
          </li>
        </ol>
      </nav>

      <div className="grid grid-cols-1 gap-6 pb-12 sm:mx-auto sm:max-w-[84rem] sm:px-8 sm:pt-4 lg:grid-cols-12 lg:gap-12 lg:pt-6">
        <div className="min-w-0 lg:col-span-7">
          <div className="lg:sticky lg:top-24">
            <Gallery images={images} name={name} />
          </div>
        </div>

        <div className="container-x min-w-0 sm:px-0 lg:col-span-5">
          <LabelBadges labels={labels} max={3} />
          <h1 className="display mt-3 text-5xl leading-[0.9] md:text-6xl">{name}</h1>
          <p className="mt-3 text-lg text-muted">{short}</p>

          <div className="mt-6">
            <BuyBox kind={product ? "product" : "bundle"} id={(product ?? bundle)!.id} />
          </div>

          {bundle ? (
            <section className="mt-8" aria-labelledby="contents-title">
              <h2 id="contents-title" className="text-lg font-bold">
                Šta je u paketu
              </h2>
              <ul className="mt-3 divide-y divide-line rounded-2xl bg-white ring-1 ring-line">
                {contents.map(({ product: p, variant: v, qty }) => (
                  <li key={`${p.id}-${v.id}`} className="flex items-center gap-3 p-3">
                    <span className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-cream">
                      <Image src={p.images[0].src} alt="" fill sizes="56px" className="object-cover" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <Link href={`/proizvod/${p.slug}`} className="font-semibold hover:underline">
                        {qty} × {p.name}
                      </Link>
                      <span className="ticket block text-xs text-muted">{v.label}</span>
                    </span>
                    <span className="num text-sm text-muted">{formatMoney(v.price * qty)}</span>
                  </li>
                ))}
                <li className="flex justify-between p-3 text-sm">
                  <span className="text-muted">Pojedinačno ukupno · {formatKg(bundleValue(catalog, bundle).grams)}</span>
                  <s className="num text-muted">{formatMoney(bundleValue(catalog, bundle).total)}</s>
                </li>
              </ul>
            </section>
          ) : null}

          <div className="mt-8 divide-y divide-line border-y border-line">
            <Accordion title="Opis" open>
              <p>{(product ?? bundle)!.description}</p>
              {bundle ? <p className="mt-2">Za: {bundle.audience}.</p> : null}
            </Accordion>
            {product ? (
              <>
                <Accordion title="Čuvanje i rok upotrebe">
                  <p>{product.storage}</p>
                  <p className="mt-2">
                    Rok upotrebe: do {product.shelfLifeDays} dana od pakovanja, na 0–{market.coldChain.maxTempC} °C. Tačan datum je na deklaraciji.
                  </p>
                </Accordion>
                <Accordion title="Predlozi za pripremu">
                  <ul className="list-disc space-y-1.5 pl-5">
                    {product.preparation.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                  <p className="mt-3 text-xs">Piletinu uvek termički obradite do unutrašnje temperature od najmanje 74 °C.</p>
                </Accordion>
                <Accordion title="Poreklo">
                  <p>{product.origin}</p>
                </Accordion>
              </>
            ) : null}
            <Accordion title="Dostava i plaćanje">
              <p>
                Porudžbine primljene do {market.cutoffHour}h isporučujemo sledećeg dana isporuke, u izabranom terminu. Dostava od {formatMoney(deliveryFrom)}
                {freeDeliveryThreshold !== null ? `, besplatna za porudžbine od ${formatMoney(freeDeliveryThreshold)}` : ""}. Plaćanje pouzećem.
              </p>
              <Link href="/dostava" className="mt-2 inline-block font-semibold underline">
                Zone i cene dostave
              </Link>
            </Accordion>
          </div>
        </div>
      </div>

      {bundlesWith.length ? (
        <section className="bg-cream py-12 md:py-16" aria-labelledby="pdp-bundles">
          <div className="container-x">
            <h2 id="pdp-bundles" className="display text-3xl md:text-4xl">
              {product ? (
                <>
                  Isplativije <span className="accent normal-case">u paketu</span>
                </>
              ) : (
                <>
                  Pogledajte <span className="accent normal-case">i ove pakete</span>
                </>
              )}
            </h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {bundlesWith.map((b) => (
                <BundleCard key={b.id} bundle={b} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {related.length ? (
        <section className="py-12 md:py-16" aria-labelledby="pdp-related">
          <div className="container-x">
            <h2 id="pdp-related" className="display text-3xl md:text-4xl">
              Odlično ide <span className="accent normal-case">uz to</span>
            </h2>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}

function Accordion({ title, open, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details className="group py-1" open={open}>
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between font-bold [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown className="size-5 transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <div className="pb-4 text-[0.95rem] leading-relaxed text-ink-3">{children}</div>
    </details>
  );
}

function buildJsonLd(catalog: Catalog, product?: Product, bundle?: Bundle) {
  const availability = (a: string) => (a === "out_of_stock" ? "https://schema.org/OutOfStock" : a === "limited" ? "https://schema.org/LimitedAvailability" : "https://schema.org/InStock");
  if (product) {
    const prices = product.variants.map((v) => v.price);
    return {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      description: product.short,
      image: product.images.map((i) => `${brand.url}${i.src}`),
      brand: { "@type": "Brand", name: brand.name },
      offers: {
        "@type": "AggregateOffer",
        priceCurrency: market.currency,
        lowPrice: Math.min(...prices),
        highPrice: Math.max(...prices),
        offerCount: prices.length,
        availability: availability(product.availability),
      },
    };
  }
  const b = bundle!;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: b.name,
    description: b.short,
    image: [`${brand.url}${b.image.src}`],
    brand: { "@type": "Brand", name: brand.name },
    offers: { "@type": "Offer", priceCurrency: market.currency, price: b.price, availability: availability(b.availability), url: `${brand.url}/proizvod/${b.slug}` },
    isRelatedTo: bundleContents(catalog, b).map((c) => ({ "@type": "Product", name: c.product.name })),
  };
}
