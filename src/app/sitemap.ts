import type { MetadataRoute } from "next";
export const dynamic = "force-static";
import { site } from "@/lib/site";
import { products } from "@/lib/products";
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: site.url, changeFrequency: "monthly", priority: 1 },
    ...products.map((p) => ({ url: `${site.url}/produtos/${p.slug}`, changeFrequency: "monthly" as const, priority: 0.7 }))];
}

