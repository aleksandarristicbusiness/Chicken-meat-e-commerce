import Link from "next/link";

export function NotFoundBody() {
  return (
    <section className="container-x flex flex-1 flex-col items-center py-24 text-center">
      <p className="eyebrow">Greška 404</p>
      <h1 className="display mt-3 text-5xl md:text-6xl">
        Ova stranica <span className="accent">ne postoji</span>
      </h1>
      <p className="mt-4 max-w-md text-muted">Možda je proizvod premešten ili je link netačan. Sveža ponuda vas čeka u prodavnici.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/prodavnica" className="btn btn-primary">
          Idi u prodavnicu
        </Link>
        <Link href="/" className="btn btn-outline">
          Početna
        </Link>
      </div>
    </section>
  );
}
