import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      /* Temporary option pages (Βήματα 0–9), noindex'd too. */
      disallow: "/dokimes",
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
