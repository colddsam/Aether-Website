import type { MetadataRoute } from "next";
import { DOC_PAGES } from "@/data/docs";
import { FEATURE_GROUPS } from "@/data/engine-facts";
import { SITE_URL } from "@/lib/constants";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-12-29T00:00:00.000Z");

  const staticRoutes = [
    "",
    "/features",
    "/workflows",
    "/download",
    "/docs",
    "/releases",
    "/license",
    "/security",
    "/terms",
    "/contributing",
  ];

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified,
    changeFrequency:
      route === "/download" || route === "/releases" ? "daily" : "weekly",
    priority:
      route === ""
        ? 1.0
        : route === "/download" || route === "/docs" || route === "/workflows"
        ? 0.9
        : 0.7,
  }));

  for (const group of FEATURE_GROUPS) {
    entries.push({
      url: `${SITE_URL}/features/${group.slug}`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  for (const doc of DOC_PAGES) {
    entries.push({
      url: `${SITE_URL}/docs/${doc.slugPath}`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  return entries;
}
