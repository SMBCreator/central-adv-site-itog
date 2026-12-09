import type { MetadataRoute } from "next";

import { getArticles, SITE_URL } from "@/lib/blog";
import { CASES } from "@/lib/cases";
import { getKktuData } from "@/lib/tools/kktu-data";
import { TOOLS } from "@/lib/tools/registry";

export default function sitemap(): MetadataRoute.Sitemap {
  const articles = getArticles();

  return [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/contact`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/faq`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/privacy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/blog`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/cases`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/tools`, changeFrequency: "monthly", priority: 0.7 },
    ...TOOLS.map((tool) => ({
      url: `${SITE_URL}/tools/${tool.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    { url: `${SITE_URL}/tools/kktu`, changeFrequency: "monthly", priority: 0.6 },
    ...getKktuData().sections.map((section) => ({
      url: `${SITE_URL}/tools/kktu/${section.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
    ...CASES.map((item) => ({
      url: `${SITE_URL}/cases/${item.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...articles.map((article) => ({
      url: `${SITE_URL}/blog/${article.slug}`,
      lastModified: article.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
