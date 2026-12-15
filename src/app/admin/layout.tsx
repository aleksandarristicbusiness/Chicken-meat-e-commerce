import type { Metadata } from "next";
import Link from "next/link";
import { brand } from "@/config/brand";
import { isTestMode } from "@/config/store";

export const metadata: Metadata = {
  title: { default: "Administracija", template: `%s · Admin · ${brand.name}` },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex min-h-dvh flex-col bg-cream/50">
      <header className="bg-ink text-bone">
        <div className="container-x flex h-14 items-center gap-6 text-sm">
          <Link href="/admin" className="font-extrabold tracking-tight">
            {brand.name} <span className="font-normal text-bone/60">admin</span>
          </Link>
          {isTestMode ? <span className="rounded bg-amber-300 px-1.5 py-0.5 text-[10px] font-bold text-amber-950">TEST</span> : null}
          <nav className="flex gap-4" aria-label="Administracija">
            <Link href="/admin" className="hover:underline">
              Porudžbine
            </Link>
            <Link href="/admin/proizvodi" className="hover:underline">
              Cene i dostupnost
            </Link>
          </nav>
          <Link href="/" className="ml-auto text-bone/70 hover:text-bone hover:underline">
            Prodavnica ↗
          </Link>
        </div>
      </header>
      <main className="container-x flex-1 py-8">{children}</main>
    </div>
  );
}
