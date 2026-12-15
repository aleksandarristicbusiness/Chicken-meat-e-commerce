import type { Availability, CategoryId, Cooking, Label } from "@/lib/types";

/**
 * Serbian (Latin) UI dictionary for shared, repeated UI strings.
 * A new market adds a sibling dictionary (e.g. `me.ts`, `ba.ts`) with the same shape.
 */
export const t = {
  nav: {
    shop: "Prodavnica",
    products: "Proizvodi",
    bundles: "Paketi",
    bestsellers: "Najprodavanije",
    quality: "Naš kvalitet",
    delivery: "Dostava",
    contact: "Kontakt",
    cart: "Korpa",
    search: "Pretraga",
    menu: "Meni",
  },
  cta: {
    shopNow: "Kupi odmah",
    explore: "Istraži proizvode",
    add: "Dodaj u korpu",
    addShort: "Dodaj",
    buyNow: "Kupi odmah",
    checkout: "Nastavi na plaćanje",
    viewCart: "Pogledaj korpu",
    continue: "Nastavi kupovinu",
    placeOrder: "Poruči",
  },
  cart: {
    title: "Vaša korpa",
    empty: "Korpa je prazna",
    emptyHint: "Dodajte svežu piletinu — isporuka stiže u hladnom lancu.",
    subtotal: "Međuzbir",
    delivery: "Dostava",
    deliveryFree: "Besplatna",
    deliveryCalc: "Obračunava se po adresi",
    total: "Ukupno",
    remove: "Ukloni",
    upsellTitle: "Dodajte uz porudžbinu",
    freeUnlocked: "Ostvarili ste besplatnu dostavu",
    minOrder: "Minimalna vrednost porudžbine je",
  },
  availability: {
    in_stock: "Na stanju",
    limited: "Ograničena količina",
    out_of_stock: "Trenutno nema",
  } satisfies Record<Availability, string>,
  labels: {
    bestseller: "Najprodavanije",
    novo: "Novo",
    "bez-kostiju": "Bez kostiju",
    marinirano: "Marinirano",
    "za-rostilj": "Za roštilj",
    akcija: "Akcija",
    porodicno: "Porodično",
  } satisfies Record<Label, string>,
  cooking: {
    rostilj: "Roštilj",
    rerna: "Rerna",
    tiganj: "Tiganj",
    kuvanje: "Kuvanje",
  } satisfies Record<Cooking, string>,
  categories: {
    sveze: "Sveži delovi",
    cela: "Cela piletina",
    rostilj: "Marinirano i roštilj",
  } satisfies Record<CategoryId, string>,
};
