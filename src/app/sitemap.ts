import type { MetadataRoute } from "next";
import { getPropertyListings } from "../lib/rentcafe";
import { landingPages } from "../data/landing-pages";
import { propertyPath } from "../lib/seo";
import { abs } from "../lib/site";

export const revalidate = 900;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const listings = await getPropertyListings();
  const now = new Date();

  const fixed: MetadataRoute.Sitemap = [
    { url: abs("/"), lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: abs("/properties"), lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: abs("/about"), changeFrequency: "monthly", priority: 0.6 },
    { url: abs("/services"), changeFrequency: "monthly", priority: 0.6 },
    { url: abs("/contact"), changeFrequency: "monthly", priority: 0.7 },
    { url: abs("/tenant-portal"), changeFrequency: "monthly", priority: 0.5 },
    { url: abs("/we-buy-houses"), changeFrequency: "monthly", priority: 0.5 },
    { url: abs("/capital-investment"), changeFrequency: "monthly", priority: 0.4 },
    { url: abs("/development"), changeFrequency: "monthly", priority: 0.4 },
  ];

  // Search pages with nothing on them are left out until they have listings again.
  const searchPages: MetadataRoute.Sitemap = landingPages
    .filter((page) => listings.some(page.filter))
    .map((page) => ({
      url: abs(`/${page.slug}`),
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.9,
    }));

  const properties: MetadataRoute.Sitemap = listings.map((listing) => ({
    url: abs(propertyPath(listing)),
    lastModified: now,
    changeFrequency: "daily" as const,
    priority: listing.availableCount > 0 ? 0.8 : 0.6,
  }));

  return [...fixed, ...searchPages, ...properties];
}
