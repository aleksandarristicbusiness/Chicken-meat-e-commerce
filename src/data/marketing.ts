/**
 * Marketing content that must be REAL in production.
 *
 * - `reviews`: add only genuine, verifiable customer reviews (with consent).
 *   While empty, the reviews section is hidden in production.
 * - `exampleReviews`: shown ONLY in test mode, visibly labelled "PRIMER".
 * - `campaigns`: genuine time-limited promotions. A countdown is rendered only
 *   when `endsAt` is set; expired campaigns hide automatically.
 */

export type Review = {
  id: string;
  name: string;
  city: string;
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
  productId?: string;
  date: string;
};

export const reviews: Review[] = [];

export const exampleReviews: Review[] = [
  {
    id: "ex1",
    name: "Primer: Marija P.",
    city: "Beograd",
    rating: 5,
    text: "Ovo je primer recenzije za prikaz dizajna. Zamenite je stvarnim utiskom kupca pre objave sajta.",
    productId: "pileci-file",
    date: "2026-01-01",
  },
  {
    id: "ex2",
    name: "Primer: Nikola S.",
    city: "Novi Sad",
    rating: 5,
    text: "Primer recenzije. U produkciji se prikazuju isključivo stvarne, proverene recenzije.",
    productId: "porodicni-paket",
    date: "2026-01-01",
  },
  {
    id: "ex3",
    name: "Primer: Jelena M.",
    city: "Beograd",
    rating: 4,
    text: "Primer recenzije za testni režim. Ne objavljivati.",
    productId: "pileci-batak",
    date: "2026-01-01",
  },
];

export type Campaign = {
  id: string;
  title: string;
  text: string;
  href: string;
  cta: string;
  /** ISO date-time; when set, a live countdown is shown. */
  endsAt?: string;
  /** Example campaigns render only in test mode, labelled "PRIMER". */
  example?: boolean;
};

export const campaigns: Campaign[] = [
  {
    id: "rostilj-vikend",
    title: "Roštilj vikend",
    text: "Primer kampanje sa stvarnim rokom važenja. Odbrojavanje se prikazuje samo kada je zadat datum završetka.",
    href: "/proizvod/rostilj-paket",
    cta: "Pogledaj Roštilj paket",
    endsAt: "2027-06-30T23:59:00+02:00",
    example: true,
  },
];

/**
 * Trust points ("Zašto mi?"). These are OPERATIONAL CLAIMS.
 * Set `confirmed: true` only after the business has verified the statement.
 * Unconfirmed points render in test mode with a "POTVRDITI" tag and are hidden in production.
 */
export type TrustIcon = "snowflake" | "shield" | "barcode" | "thermometer" | "truck" | "leaf";
export type TrustPoint = { id: string; icon: TrustIcon; title: string; text: string; confirmed: boolean };

export const trustPoints: TrustPoint[] = [
  {
    id: "svezina",
    icon: "snowflake",
    title: "Svežina, ne zaliha",
    text: "Piletina se pakuje za vašu porudžbinu i isporučuje sledećeg dana isporuke — sveže, nikada smrznuto i odmrznuto.",
    confirmed: false,
  },
  {
    id: "standardi",
    icon: "shield",
    title: "Kontrolisani standardi",
    text: "Meso potiče iz objekata odobrenih od strane Uprave za veterinu, sa HACCP sistemom bezbednosti hrane. Broj odobrenja: PLACEHOLDER.",
    confirmed: false,
  },
  {
    id: "sledljivost",
    icon: "barcode",
    title: "Puna sledljivost",
    text: "Svako pakovanje nosi deklaraciju sa brojem serije, datumom pakovanja i rokom upotrebe — znate odakle je i kada je spakovano.",
    confirmed: false,
  },
  {
    id: "skladistenje",
    icon: "thermometer",
    title: "Pravilno skladištenje",
    text: "Od klanice do isporuke meso se čuva na 0 °C do +4 °C, uz kontinuirano praćenje temperature.",
    confirmed: false,
  },
  {
    id: "dostava",
    icon: "truck",
    title: "Hladna dostava",
    text: "Isporuka rashlađenim vozilom ili u izolovanoj ambalaži sa rashladnim uloškom, u terminu koji sami birate.",
    confirmed: false,
  },
  {
    id: "poreklo",
    icon: "leaf",
    title: "Transparentno poreklo",
    text: "Domaća piletina sa poznatih farmi iz Srbije. Naziv farme i klanice: PLACEHOLDER.",
    confirmed: false,
  },
];
