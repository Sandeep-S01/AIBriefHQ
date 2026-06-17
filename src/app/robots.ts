import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/src/lib/site";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/brief", "/prompts", "/privacy", "/terms"],
        disallow: ["/admin", "/api", "/analyze/history"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
