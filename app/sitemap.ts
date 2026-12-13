import type { MetadataRoute } from "next";
import { negocio } from "@/lib/negocio";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: negocio.urlSitio, changeFrequency: "monthly", priority: 1 }];
}
