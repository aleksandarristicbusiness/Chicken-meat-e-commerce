import type { MetadataRoute } from "next";
import { brand } from "@/config/brand";
import { bundles, products } from "@/data/catalog";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/prodavnica", "/paketi", "/kvalitet", "/dostava", "/kontakt", "/uslovi", "/privatnost"];
  return [
    ...pages.map((p) => ({ url: `${brand.url}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.6 })),
    ...[...products, ...bundles].map((x) => ({ url: `${brand.url}/proizvod/${x.slug}`, changeFrequency: "weekly" as const, priority: 0.8 })),
  ];
}
