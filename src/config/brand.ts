/**
 * Brand configuration — the single place to rename / rebrand the store.
 * Everything customer-facing reads from here; nothing else hardcodes the name.
 *
 * Fields marked PLACEHOLDER must be replaced with real business data before launch.
 */
export const brand = {
  name: "FRESH CHICKEN",
  /** Two-letter monogram used in the seal / favicon. */
  monogram: "FC",
  /** Short line used in metadata and footer. */
  tagline: "Sveža piletina, isporučena u hladnom lancu.",
  /** Order-number prefix, e.g. FC-2026-000123 */
  orderPrefix: "FC",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",

  contact: {
    phone: "+381 60 000 0000", // PLACEHOLDER
    phoneHref: "tel:+381600000000", // PLACEHOLDER
    email: "porudzbine@example.rs", // PLACEHOLDER
    hours: "Pon–Sub 08:00–20:00", // PLACEHOLDER
    city: "Beograd",
  },

  /** Legally required merchant data (Zakon o trgovini / Zakon o zaštiti potrošača). */
  legal: {
    companyName: "PLACEHOLDER d.o.o.",
    address: "PLACEHOLDER ulica i broj, 11000 Beograd",
    pib: "PLACEHOLDER",
    maticniBroj: "PLACEHOLDER",
    vetApproval: "PLACEHOLDER",
  },
} as const;

export type Brand = typeof brand;
