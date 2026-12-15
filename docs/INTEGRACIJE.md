# Integracije i prelazak u produkciju

## 1. Kartično plaćanje (Srbija)

Stripe i PayPal Checkout nisu dostupni trgovcima registrovanim u Srbiji. Kartice se primaju preko banke/acquirera
koji obezbeđuje hostovanu 3-D Secure stranicu (npr. Payten/NestPay preko banke, AllSecure, Monri, ChipCard).

Tok je već implementiran nezavisno od provajdera (`src/lib/payments/index.ts`):

1. `placeOrder` kreira porudžbinu sa statusom `ceka-placanje` i poziva `provider.start(order)`.
2. Kupac se preusmerava na stranicu banke (`redirectUrl`).
3. Povratni URL (okUrl/failUrl) → verifikacija potpisa (HASH) → `placeno` + status `nova`, ili `odbijeno`.
4. Kod odbijanja kupac na `/porudzbina/[token]` može da pokuša ponovo ili da pređe na pouzeće.

Za stvarnog provajdera:

- Implementirati `PaymentProvider` (`nestpayProvider` je stub) i rutu za povratni poziv banke koja **na serveru** proverava potpis i iznos.
- `PAYMENT_PROVIDER=nestpay`, a `PAYMENT_PROVIDER_READY=true` tek posle sertifikacije banke.
- Obavezni logotipi kartica i „Visa Secure / Mastercard ID Check" na stranici plaćanja, prema ugovoru sa bankom.
- Za meso promenljive težine: ako konačna cena zavisi od merenja, dogovoriti sa bankom preautorizaciju ili zadržati samo pouzeće.

## 2. Obaveštenja

`src/lib/notify.ts`: `notifyOrderPlaced` i `notifyStatusChange` trenutno samo pišu u log.
Povezati transakcioni e-mail (npr. Postmark, Mailgun, SES) i/ili SMS provajdera. Tek tada vratiti u UI rečenice
tipa „Poslali smo potvrdu na e-mail" — do tada sajt to namerno ne tvrdi.

## 3. Baza podataka

`src/lib/db.ts` je JSON fajl sa serijalizovanim upisima — pogodno za test i jedan server.
Za produkciju zameniti implementaciju (Postgres/SQLite) zadržavajući izvezene funkcije.
`DATA_DIR` mora biti na trajnom disku sa rezervnim kopijama (lični podaci kupaca).

## 4. Produkcijska provera

- `NEXT_PUBLIC_STORE_MODE=production`, `NEXT_PUBLIC_SITE_URL`, jaki `ADMIN_PASSWORD` i `ADMIN_SECRET`.
- Svi PLACEHOLDER podaci iz README-a zamenjeni; pravni tekstovi pregledani.
- HTTPS (admin kolačić je `secure` u produkciji).
- Slike: povezati CDN loader ili vratiti Next optimizator na serveru gde je sharp dozvoljen (`next.config.ts`).
