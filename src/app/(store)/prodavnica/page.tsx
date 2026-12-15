import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductCard } from "@/components/product/product-card";
import { DeliveryEstimate } from "@/components/shop/delivery-estimate";
import { ShopBrowser } from "@/components/shop/shop-browser";
import { getCatalog } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Prodavnica — sveža piletina online",
  description: "Pileći file, batak, karabatak, krilca, cela piletina i marinirano za roštilj. Jasna cena po kilogramu, dostava u hladnom lancu.",
  alternates: { canonical: "/prodavnica" },
};

export default async function ShopPage() {
  const catalog = await getCatalog();
  const fallback = [...catalog.products].sort((a, b) => a.rank - b.rank);
  return (
    <div className="container-x pt-8 pb-16 md:pt-12">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow text-paprika">Prodavnica</p>
          <h1 className="display mt-1 text-5xl md:text-6xl">
            Sveža piletina <span className="accent normal-case">po meri</span>
          </h1>
          <p className="mt-2 max-w-xl text-muted">Sve cene su sa PDV-om, uz jasnu cenu po kilogramu. Vi birate pakovanje, a mi ga spremamo za vašu porudžbinu.</p>
        </div>
        <DeliveryEstimate className="rounded-2xl bg-white p-4 ring-1 ring-line md:max-w-xs" />
      </header>
      <div className="mt-6">
        <Suspense
          fallback={
            <div className="mt-[7.5rem] grid gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
              {fallback.map((p, i) => (
                <ProductCard key={p.id} product={p} eager={i < 2} />
              ))}
            </div>
          }
        >
          <ShopBrowser />
        </Suspense>
      </div>
    </div>
  );
}
