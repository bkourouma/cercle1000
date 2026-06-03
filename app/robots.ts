// Existing dependencies reused: Next.js metadata route support.
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  return {
    host: baseUrl,
    rules: {
      allow: "/",
      disallow: ["/admin", "/dashboard", "/formations", "/api"]
    },
    sitemap: `${baseUrl}/sitemap.xml`
  };
}
