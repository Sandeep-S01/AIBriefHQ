import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/src/lib/site";

const publicRoutes = ["/", "/brief", "/prompts", "/analyze", "/archive", "/lab", "/privacy", "/terms"];

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  const now = new Date();

  return publicRoutes.map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: now,
    changeFrequency: route === "/" ? "weekly" : "daily",
    priority: route === "/" ? 1 : 0.7,
  }));
}
