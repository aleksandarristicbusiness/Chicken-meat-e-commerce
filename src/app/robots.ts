import type { MetadataRoute } from "next";
import { brand } from "@/config/brand";
import { isTestMode } from "@/config/store";

export default function robots(): MetadataRoute.Robots {
  if (isTestMode) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/korpa", "/placanje", "/porudzbina"] },
    sitemap: `${brand.url}/sitemap.xml`,
  };
}
