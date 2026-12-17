import type { MetadataRoute } from "next";
import { publicPages, siteUrl } from "@/lib/site-seo";
export default function sitemap(): MetadataRoute.Sitemap {
  return publicPages.map(path => ({ url: new URL(path, siteUrl).href }));
}
