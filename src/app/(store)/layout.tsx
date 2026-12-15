import { Suspense } from "react";
import { AddedToast, MobileCartBar } from "@/components/cart/cart-bar";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { AnnouncementBar, Footer, TestModeBanner } from "@/components/layout/chrome";
import { Header } from "@/components/layout/header";
import { Logo } from "@/components/layout/logo";
import { CatalogProvider } from "@/components/providers/catalog-context";
import { getCatalog } from "@/lib/catalog";
import type { Catalog } from "@/lib/types";

/** Strip long-form copy the client never needs (keeps the RSC payload small). */
function clientCatalog(c: Catalog): Catalog {
  return {
    ...c,
    products: c.products.map((p) => ({ ...p, description: "", storage: "", preparation: [], origin: "" })),
    bundles: c.bundles.map((b) => ({ ...b, description: "" })),
  };
}

export default async function StoreLayout({ children }: LayoutProps<"/">) {
  const catalog = await getCatalog();
  return (
    <CatalogProvider catalog={clientCatalog(catalog)}>
      <a href="#main" className="sr-only z-50 rounded-full bg-ink px-4 py-2 text-bone focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Preskoči na sadržaj
      </a>
      <TestModeBanner />
      <AnnouncementBar />
      <Suspense fallback={<HeaderShell />}>
        <Header />
      </Suspense>
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
      {/* Pathname-aware client chrome; on runtime-only routes it streams in right after the shell. */}
      <Suspense fallback={null}>
        <CartDrawer />
        <MobileCartBar />
        <AddedToast />
      </Suspense>
    </CatalogProvider>
  );
}

/** Same footprint as <Header/> so nothing shifts while it streams in on runtime-only routes. */
function HeaderShell() {
  return (
    <div className="sticky top-0 z-30 border-b border-line/80 bg-bone/92">
      <div className="container-x flex h-16 items-center md:h-[4.5rem]">
        <Logo className="max-lg:mx-auto max-sm:[&>span:last-child]:text-[1.3rem]" />
      </div>
    </div>
  );
}
