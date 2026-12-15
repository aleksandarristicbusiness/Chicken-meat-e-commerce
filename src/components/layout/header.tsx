"use client";

import Form from "next/form";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronRight, Menu, Phone, Search, ShoppingBag, X } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { useCatalog } from "@/components/providers/catalog-context";
import { useCart } from "@/components/cart/use-cart";
import { brand } from "@/config/brand";
import { cartUi, useCartUi } from "@/lib/cart-store";
import { formatMoney } from "@/lib/format";
import { t } from "@/i18n/sr";

const NAV = [
  { href: "/prodavnica", label: t.nav.shop },
  { href: "/paketi", label: t.nav.bundles },
  { href: "/prodavnica?sort=popularno", label: t.nav.bestsellers },
  { href: "/kvalitet", label: t.nav.quality },
  { href: "/kontakt", label: t.nav.contact },
];

export function Header() {
  const catalog = useCatalog();
  const c = useCart();
  const { bump } = useCartUi();
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDialogElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setSearchOpen(false);
    setMenuOpen(false);
  }

  useEffect(() => {
    const d = menuRef.current;
    if (!d) return;
    if (menuOpen && !d.open) d.showModal();
    if (!menuOpen && d.open) d.close();
  }, [menuOpen]);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-bone/92 backdrop-blur-md">
      <div className="container-x flex h-16 items-center gap-3 md:h-[4.5rem]">
        <button
          type="button"
          className="-ml-2 grid size-11 place-items-center rounded-full hover:bg-cream lg:hidden"
          onClick={() => setMenuOpen(true)}
          aria-label="Otvori meni"
        >
          <Menu className="size-6" aria-hidden />
        </button>

        <Logo className="max-lg:mx-auto max-sm:[&>span:last-child]:text-[1.3rem]" />

        <nav aria-label="Glavna navigacija" className="ml-8 hidden lg:block">
          <ul className="flex items-center gap-1 text-[0.95rem] font-semibold">
            <li>
              <NavLink href="/prodavnica" active={pathname === "/prodavnica"}>
                {t.nav.shop}
              </NavLink>
            </li>
            <li className="group relative">
              <button
                type="button"
                className="flex items-center gap-1 rounded-full px-3.5 py-2 hover:bg-cream"
                aria-haspopup="true"
              >
                {t.nav.products} <ChevronDown className="size-4 transition-transform group-focus-within:rotate-180 group-hover:rotate-180" aria-hidden />
              </button>
              <div className="invisible absolute top-full left-0 w-[34rem] pt-2 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                <div className="grid grid-cols-2 gap-2 rounded-3xl bg-white p-3 shadow-[var(--shadow-float)] ring-1 ring-line">
                  {catalog.categories.map((cat) => (
                    <Link key={cat.id} href={`/prodavnica?kategorija=${cat.id}`} className="flex items-center gap-3 rounded-2xl p-2 hover:bg-cream">
                      <span className="relative size-14 overflow-hidden rounded-xl bg-cream">
                        <Image src={cat.image} alt="" fill sizes="56px" className="object-cover" />
                      </span>
                      <span>
                        <span className="block font-bold">{cat.name}</span>
                        <span className="block text-xs font-normal text-muted">{cat.short}</span>
                      </span>
                    </Link>
                  ))}
                  <Link href="/paketi" className="flex items-center gap-3 rounded-2xl bg-ink p-2 text-bone hover:bg-ink-3">
                    <span className="relative size-14 overflow-hidden rounded-xl">
                      <Image src="/images/photos/family-4.jpg" alt="" fill sizes="56px" className="object-cover" />
                    </span>
                    <span>
                      <span className="block font-bold">Paketi</span>
                      <span className="block text-xs font-normal text-bone/70">Porodični, nedeljni, roštilj — uz uštedu</span>
                    </span>
                  </Link>
                </div>
              </div>
            </li>
            {NAV.slice(1).map((n) => (
              <li key={n.href}>
                <NavLink href={n.href} active={pathname === n.href}>
                  {n.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-1 max-lg:ml-0">
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full hover:bg-cream"
            onClick={() => setSearchOpen((v) => !v)}
            aria-expanded={searchOpen}
            aria-controls="site-search"
            aria-label={t.nav.search}
          >
            {searchOpen ? <X className="size-5" aria-hidden /> : <Search className="size-5" aria-hidden />}
          </button>
          <button
            type="button"
            onClick={() => cartUi.open()}
            className="relative flex h-11 items-center gap-2 rounded-full px-2.5 hover:bg-cream md:bg-ink md:px-4 md:text-bone md:hover:bg-ink-3"
            aria-label={`${t.nav.cart}: ${c.itemCount} ${c.itemCount === 1 ? "artikal" : "artikala"}, ${formatMoney(c.subtotal)}`}
          >
            <span key={bump} className="relative animate-pop">
              <ShoppingBag className="size-5" aria-hidden />
              {c.itemCount > 0 ? (
                <span className="num absolute -top-2 -right-2.5 grid min-w-5 place-items-center rounded-full bg-paprika px-1 text-[11px] font-bold text-white md:hidden">
                  {c.itemCount}
                </span>
              ) : null}
            </span>
            <span className="num hidden text-sm font-bold md:inline">{c.itemCount > 0 ? formatMoney(c.subtotal) : t.nav.cart}</span>
          </button>
        </div>
      </div>

      {searchOpen ? (
        <div id="site-search" className="border-t border-line bg-bone">
          <Form action="/prodavnica" className="container-x flex gap-2 py-3">
            <label htmlFor="q" className="sr-only">
              Pretraži proizvode
            </label>
            <input ref={searchRef} id="q" name="q" type="search" placeholder="Pretraži: file, batak, paket…" className="field min-h-12" autoComplete="off" />
            <button type="submit" className="btn btn-dark min-h-12">
              Traži
            </button>
          </Form>
        </div>
      ) : null}

      <dialog
        ref={menuRef}
        onClose={() => setMenuOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setMenuOpen(false);
        }}
        aria-label="Meni"
        className="fixed inset-y-0 left-0 m-0 h-dvh max-h-dvh w-[88%] max-w-sm bg-bone p-0 text-ink backdrop:bg-ink/50"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-line px-5 py-3">
            <Logo />
            <button type="button" onClick={() => setMenuOpen(false)} className="grid size-11 place-items-center rounded-full hover:bg-cream" aria-label="Zatvori meni">
              <X className="size-5" aria-hidden />
            </button>
          </div>
          <nav aria-label="Mobilna navigacija" className="flex-1 overflow-y-auto px-3 py-4">
            <p className="eyebrow px-2 pb-2 text-muted">{t.nav.products}</p>
            <ul className="grid grid-cols-2 gap-2 px-2">
              {catalog.categories.map((cat) => (
                <li key={cat.id}>
                  <Link href={`/prodavnica?kategorija=${cat.id}`} className="block overflow-hidden rounded-2xl bg-white ring-1 ring-line">
                    <span className="relative block aspect-[16/10]">
                      <Image src={cat.image} alt="" fill sizes="45vw" className="object-cover" />
                    </span>
                    <span className="block px-3 py-2 text-sm font-bold">{cat.name}</span>
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/paketi" className="block overflow-hidden rounded-2xl bg-ink text-bone">
                  <span className="relative block aspect-[16/10]">
                    <Image src="/images/photos/family-4.jpg" alt="" fill sizes="45vw" className="object-cover" />
                  </span>
                  <span className="block px-3 py-2 text-sm font-bold">Paketi · uz uštedu</span>
                </Link>
              </li>
            </ul>
            <ul className="mt-5 divide-y divide-line border-y border-line">
              {[...NAV, { href: "/dostava", label: t.nav.delivery }].map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="flex items-center justify-between px-3 py-4 text-lg font-bold">
                    {n.label} <ChevronRight className="size-5 text-muted" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="border-t border-line p-5 text-sm">
            <a href={brand.contact.phoneHref} className="btn btn-outline w-full">
              <Phone className="size-4" aria-hidden /> {brand.contact.phone}
            </a>
            <p className="mt-2 text-center text-xs text-muted">{brand.contact.hours}</p>
          </div>
        </div>
      </dialog>
    </header>
  );
}

function NavLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link href={href} aria-current={active ? "page" : undefined} className={`block rounded-full px-3.5 py-2 hover:bg-cream ${active ? "bg-cream" : ""}`}>
      {children}
    </Link>
  );
}
