import { MetadataRoute } from "next";
import { getAllProductsForBuild } from "./lib/products-build";
import { getAllBlogsForBuild } from "./lib/blogs-build";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://sandaruwanbandara.dev";
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/products`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/stack`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/focus`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.65,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];

  // Dynamic products + attached legal/guide docs
  let productEntries: MetadataRoute.Sitemap = [];
  try {
    const products = await getAllProductsForBuild();
    for (const p of products) {
      const lastMod = p.updatedAt
        ? new Date(p.updatedAt)
        : p.createdAt
        ? new Date(p.createdAt)
        : now;

      productEntries.push({
        url: `${baseUrl}/products/${p.id}`,
        lastModified: lastMod,
        changeFrequency: "weekly",
        priority: 0.85,
      });

      if (p.userGuide?.trim()) {
        productEntries.push({
          url: `${baseUrl}/products/${p.id}/guide`,
          lastModified: lastMod,
          changeFrequency: "monthly",
          priority: 0.6,
        });
      }
      if (p.privacyPolicy?.trim()) {
        productEntries.push({
          url: `${baseUrl}/products/${p.id}/privacy`,
          lastModified: lastMod,
          changeFrequency: "yearly",
          priority: 0.4,
        });
      }
      if (p.termsAndConditions?.trim()) {
        productEntries.push({
          url: `${baseUrl}/products/${p.id}/terms`,
          lastModified: lastMod,
          changeFrequency: "yearly",
          priority: 0.4,
        });
      }
    }
  } catch {
    productEntries = [];
  }

  // Live Firestore + default blog posts
  let blogEntries: MetadataRoute.Sitemap = [];
  try {
    const blogs = await getAllBlogsForBuild();
    blogEntries = blogs.map((b) => ({
      url: `${baseUrl}/blog/${b.id}`,
      lastModified: b.createdAt ? new Date(b.createdAt) : now,
      changeFrequency: "monthly",
      priority: 0.8,
    }));
  } catch {
    blogEntries = [];
  }

  return [...staticRoutes, ...productEntries, ...blogEntries];
}
