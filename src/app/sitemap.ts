import type { MetadataRoute } from "next";
import { LEGAL_PATHS } from "@/lib/legal";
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
    {
      url: `${SITE_URL}${LEGAL_PATHS.terms}`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${SITE_URL}${LEGAL_PATHS.privacy}`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${SITE_URL}${LEGAL_PATHS.gdpr}`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${SITE_URL}${LEGAL_PATHS.acceptableUse}`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}
