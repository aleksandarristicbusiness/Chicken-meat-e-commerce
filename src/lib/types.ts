export type CategoryId = "sveze" | "cela" | "rostilj";
export type Cooking = "rostilj" | "rerna" | "tiganj" | "kuvanje";
export type Occasion = "brza-vecera" | "rostilj" | "porodicni-rucak" | "meal-prep";
export type Availability = "in_stock" | "limited" | "out_of_stock";

export type Label =
  | "bestseller"
  | "novo"
  | "bez-kostiju"
  | "marinirano"
  | "za-rostilj"
  | "akcija"
  | "porodicno";

export type Variant = {
  id: string;
  /** Display label, e.g. "1 kg" or "1 kom (≈ 1,8 kg)" */
  label: string;
  /** Net weight in grams (approximate for whole birds). */
  grams: number;
  /** Price in RSD (incl. VAT). */
  price: number;
  /** Previous price — rendered ONLY if set (must be a real prior price). */
  compareAtPrice?: number;
  /** Approximate portions (≈ 200 g per adult portion). */
  portions: number;
  approxWeight?: boolean;
};

export type Product = {
  kind: "product";
  id: string;
  slug: string;
  name: string;
  short: string;
  description: string;
  category: CategoryId;
  cooking: Cooking[];
  occasions: Occasion[];
  labels: Label[];
  images: { src: string; alt: string; note?: string }[];
  variants: Variant[];
  defaultVariant: string;
  availability: Availability;
  bestseller: boolean;
  /** Sort weight for "Najprodavanije" — lower = more popular. Replace with real sales data. */
  rank: number;
  shelfLifeDays: number;
  storage: string;
  preparation: string[];
  origin: string;
  /** Product ids that pair well (cross-sell). */
  pairsWith: string[];
};

export type BundleItem = { productId: string; variantId: string; qty: number };

export type Bundle = {
  kind: "bundle";
  id: string;
  slug: string;
  name: string;
  short: string;
  description: string;
  audience: string;
  image: { src: string; alt: string; note?: string };
  items: BundleItem[];
  price: number;
  portions: number;
  labels: Label[];
  availability: Availability;
  rank: number;
};

export type Category = {
  id: CategoryId;
  name: string;
  short: string;
  image: string;
};

export type Catalog = {
  products: Product[];
  bundles: Bundle[];
  categories: Category[];
};

/** Admin-editable overrides persisted in the data store. */
export type ProductOverride = {
  variants?: Record<string, { price?: number; compareAtPrice?: number | null }>;
  availability?: Availability;
  bestseller?: boolean;
};
export type BundleOverride = { price?: number; availability?: Availability };
