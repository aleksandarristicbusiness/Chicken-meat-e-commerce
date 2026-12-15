/**
 * Market & store configuration.
 *
 * Built for Serbia first; a new Balkan market = a new entry in `markets`
 * (locale, currency, delivery rules) + a dictionary in src/i18n.
 *
 * EVERY delivery / pricing rule below is a PLACEHOLDER until confirmed by
 * the business (delivery economics, courier contract, zones).
 */

export type StoreMode = "test" | "production";

export const storeMode: StoreMode =
  process.env.NEXT_PUBLIC_STORE_MODE === "production" ? "production" : "test";

export const isTestMode = storeMode === "test";

export type DeliveryZone = {
  id: string;
  label: string;
  /** Postal-code prefixes that belong to the zone (used for auto-detect). */
  postalPrefixes: string[];
  fee: number;
  /** null → no free delivery in this zone */
  freeFrom: number | null;
};

export type DeliverySlot = { id: string; label: string };

export type Market = {
  id: string;
  locale: string;
  currency: string;
  country: string;
  vatNote: string;
  minOrder: number;
  freeDelivery: { enabled: boolean; threshold: number };
  /** Orders placed before this local hour are delivered next delivery day. */
  cutoffHour: number;
  /** 0 = Sunday … 6 = Saturday */
  deliveryDays: number[];
  timeZone: string;
  slots: DeliverySlot[];
  zones: DeliveryZone[];
  coldChain: { maxTempC: number };
};

export const markets: Record<string, Market> = {
  rs: {
    id: "rs",
    locale: "sr-Latn-RS",
    currency: "RSD",
    country: "Srbija",
    vatNote: "Sve cene su izražene u dinarima, sa uračunatim PDV-om.",
    minOrder: 1500, // PLACEHOLDER
    freeDelivery: { enabled: true, threshold: 5000 }, // PLACEHOLDER — confirm delivery economics
    cutoffHour: 14, // PLACEHOLDER
    deliveryDays: [1, 2, 3, 4, 5, 6], // PLACEHOLDER Mon–Sat
    timeZone: "Europe/Belgrade",
    slots: [
      { id: "08-12", label: "08:00 – 12:00" },
      { id: "12-16", label: "12:00 – 16:00" },
      { id: "16-20", label: "16:00 – 20:00" },
    ], // PLACEHOLDER
    zones: [
      {
        id: "bg-centar",
        label: "Beograd – gradske opštine",
        postalPrefixes: ["110", "111"],
        fee: 350,
        freeFrom: 5000,
      },
      {
        id: "bg-sire",
        label: "Beograd – prigradske opštine",
        postalPrefixes: ["112", "113", "114", "115", "116", "117", "118"],
        fee: 490,
        freeFrom: 5000,
      },
      {
        id: "ns",
        label: "Novi Sad",
        postalPrefixes: ["210", "211"],
        fee: 590,
        freeFrom: 7000,
      },
    ], // PLACEHOLDER — fees and coverage
    coldChain: { maxTempC: 4 },
  },
};

export const market: Market = markets[process.env.NEXT_PUBLIC_MARKET ?? "rs"] ?? markets.rs;

export function zoneForPostal(postal: string): DeliveryZone | undefined {
  const p = postal.replace(/\s/g, "");
  return market.zones.find((z) => z.postalPrefixes.some((pre) => p.startsWith(pre)));
}

/** The lowest fee / free-delivery threshold, used for marketing copy. */
export const deliveryFrom = Math.min(...market.zones.map((z) => z.fee));
export const freeDeliveryThreshold = market.freeDelivery.enabled
  ? market.freeDelivery.threshold
  : null;
