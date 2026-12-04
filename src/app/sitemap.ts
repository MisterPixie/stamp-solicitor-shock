import type { MetadataRoute } from "next";
import { GUIDE_PATHS, SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-12-04");

  return [
    {
      url: SITE_URL,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}${GUIDE_PATHS.buyingCosts}`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}${GUIDE_PATHS.sharedOwnership}`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}${GUIDE_PATHS.staircasing}`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
  ];
}
