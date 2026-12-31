import type { MetadataRoute } from "next";
import content from "@/data/content.json";
import { siteUrl } from "@/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", ...content.projects.map((p) => `/work/${p.slug}`)].map((path) => ({ url: `${siteUrl}${path}` }));
}
