# FRESH CHICKEN — online prodavnica sveže piletine (Srbija)

Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind 4. Jezik: srpski (latinica), valuta RSD.

> **Status: TEST režim.** Porudžbine se čuvaju lokalno i ne isporučuju se, kartično plaćanje je simulirano,
> a svi poslovni podaci označeni sa **PLACEHOLDER / POTVRDITI** moraju se zameniti stvarnim podacima pre lansiranja.

## Pokretanje

```powershell
npm install
npm run build
npm start          # http://localhost:3000
# ili za razvoj: npm run dev
```

- Admin: <http://localhost:3000/admin> — u TEST režimu lozinka je `admin` (promenite preko `ADMIN_PASSWORD`).
- Podešavanja okruženja: kopirajte `.env.example` u `.env.local`.
- Porudžbine i izmene cena čuvaju se u `data/db.json` (van gita).

> **Slike:** ugrađeni Next.js optimizator (sharp/libvips) je namerno isključen jer ga endpoint zaštita blokira.
> Veličine 480/960/≈1400 px su unapred generisane u `public/images/photos`, a `src/lib/image-loader.ts` bira odgovarajuću.
> Native paket `@img/sharp-win32-x64` je premešten van `node_modules`; `npm install` ga može vratiti, ali se ne učitava dok je loader „custom“.

## Deploy na Cloudflare (Workers + OpenNext)

Na Cloudflare-u porudžbine i admin izmene idu u **D1** (`src/lib/db-d1.ts`, tabele se prave same), keš kataloga u **R2**,
a lokalno i dalje radi `data/db.json`. Konfiguracija: `wrangler.jsonc`, `open-next.config.ts`.

Jednokratno, u Cloudflare dashboardu:

1. **Storage & Databases → D1 → Create** — ime tačno `fresh-chicken-db`.
2. **R2 → (Enable / Purchase R2, besplatan nivo) → Create bucket** — ime tačno `fresh-chicken-cache`.
3. **Workers & Pages → Create → Import a repository** → izaberite ovaj GitHub repo, pa podesite:
   - Project name: `fresh-chicken` (mora biti isto kao `name` u `wrangler.jsonc`)
   - Build command: `npx opennextjs-cloudflare build`
   - Deploy command: `npx opennextjs-cloudflare deploy`
   - Build variables: `NEXT_PUBLIC_SITE_URL` = javni URL (npr. `https://fresh-chicken.<nalog>.workers.dev`), po potrebi `NEXT_PUBLIC_STORE_MODE`
4. Posle prvog deploy-a: **Worker → Settings → Variables and Secrets** → dodajte **Secret** `ADMIN_PASSWORD` i `ADMIN_SECRET`
   (dugačke nasumične vrednosti). Na Cloudflare-u podrazumevana lozinka `admin` **ne radi** ni u TEST režimu.

Svaki `git push` na glavnu granu zatim automatski pravi novi deploy. Lokalno: `npm run deploy` (zahteva Node ≥ 22.19 i `npx wrangler login`).

## Šta je funkcionalno

| Oblast | Gde |
|---|---|
| Katalog, kategorije, pretraga, filteri (priprema, bez kostiju), sortiranje | `/prodavnica` |
| Varijante (gramaža), cena po kg, dostupnost, oznake | kartice proizvoda, `/proizvod/[slug]` |
| Porodični / nedeljni / roštilj / štedni paketi sa transparentnom uštedom | `/paketi` |
| Korpa (fioka + strana), prag besplatne dostave, minimalna porudžbina, preporuke | `/korpa` |
| Checkout na jednoj strani: provera poštanskog broja → zona, dan i termin, pouzeće / kartica | `/placanje` |
| Server ponovo računa cene i dostavu; odbija zastarelu korpu | `src/app/actions/order.ts` |
| Potvrda porudžbine, oporavak neuspelog plaćanja, „Poruči ponovo" | `/porudzbina/[token]` |
| Admin: porudžbine, statusi, cene / stara cena / dostupnost / najprodavanije | `/admin` |

## Gde se šta menja

| Šta | Fajl |
|---|---|
| Ime brenda, kontakt, pravni podaci firme | `src/config/brand.ts` |
| Zone i cene dostave, prag besplatne dostave, minimum, rok za poručivanje, termini | `src/config/store.ts` |
| Proizvodi, varijante, osnovne cene, opisi, rangiranje (`rank`), paketi | `src/data/catalog.ts` |
| Brze izmene cena/dostupnosti bez deploy-a | `/admin/proizvodi` |
| Tekstovi interfejsa | `src/i18n/sr.ts` |
| Fotografije (izvori i licence) | `public/images/photos`, `public/images/IMAGE-SOURCES.json` |

Zamena fotografije: snimite JPG (≥1400 px širine) pod istim imenom, pa generišite `-480.jpg` i `-960.jpg` verzije
(bilo kojim alatom; isti odnos stranica).

## PLACEHOLDER lista — obavezno pre lansiranja

1. **Podaci o firmi** (naziv, adresa, PIB, MB, broj veterinarskog odobrenja objekta), telefon, e-pošta, radno vreme.
2. **Dostava**: zone (poštanski brojevi), cene, prag besplatne dostave (trenutno 5.000 RSD / Novi Sad 7.000), minimum (1.500), rok 14h, termini, dani.
3. **Cene i asortiman** — sve cene su primeri. „Stara cena" se sme uneti samo ako je stvarna prethodna cena.
4. **Tvrdnje o kvalitetu** označene „POTVRDITI" na `/kvalitet` (poreklo, klanica, sertifikati, temperatura hladnog lanca).
5. **Pravni tekstovi** `/uslovi` i `/privatnost` su nacrti — mora ih pregledati pravnik (ZZP, ZZPL, e-trgovina).
6. **Fotografije** — privremene Unsplash fotografije; zameniti sopstvenim fotografijama proizvoda.
7. **Obaveštenja** (e-pošta / SMS kupcu i prodavcu) — `src/lib/notify.ts` trenutno samo loguje.
8. **Kartično plaćanje** — vidi `docs/INTEGRACIJE.md`.
9. **Baza** — lokalno JSON fajl; na Cloudflare-u D1 (`src/lib/db-d1.ts`). Isti API u `src/lib/db.ts`; podesite redovan izvoz/backup D1 baze.
10. **Analitika** — `src/lib/analytics.ts` šalje događaje u `dataLayer`; povezati GTM/GA4 uz cookie saglasnost.

## Dokumentacija

- `docs/STRATEGIJA.md` — analiza referenci (Porter & York, Crowd Cow), vizuelni pravac, konverziona strategija.
- `docs/INTEGRACIJE.md` — plaćanje, obaveštenja, baza, produkcija.

## Testiranje (urađeno pre predaje)

- **E2E (17 scenarija, mobilni 390 px):** dodavanje u korpu, minimalna porudžbina, validacija telefona, porudžbina pouzećem → potvrda, kartica (test gateway) uspeh/odbijanje → prelazak na pouzeće, pretraga, varijante, sticky „Dodaj“ traka, admin (prijava, status, izmena cene vidljiva u prodavnici). Svi prolaze, bez grešaka u konzoli.
- **Vizuelni audit:** 11 stranica × 3 ekrana (1440 / 834 / 390 px) — bez horizontalnog prelivanja, sve slike imaju `alt`.
- Skripte su van projekta (`../research/e2e.js`, `../research/audit.js`, Playwright + Edge) i rade nad `npx next start -p 3100`.
