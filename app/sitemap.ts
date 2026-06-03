// Existing dependencies reused: Next.js metadata route support.
import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const routes = ["", "/cercle", "/videos", "/masterclasses", "/blog", "/connexion", "/inscription"];

  return routes.map((route) => ({
    changeFrequency: route === "" ? "weekly" : "monthly",
    lastModified: new Date(),
    priority: route === "" ? 1 : 0.7,
    url: `${baseUrl}${route}`
  }));
}
