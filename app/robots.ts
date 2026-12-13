import type { MetadataRoute } from "next";
import { negocio } from "@/lib/negocio";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/panel" },
    sitemap: `${negocio.urlSitio}/sitemap.xml`,
  };
}
