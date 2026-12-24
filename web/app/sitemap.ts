import type { MetadataRoute } from "next";
import { getChapters } from "@/lib/chapters";
import { story } from "@/story.config";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = story.url.replace(/\/$/, "");
  const home: MetadataRoute.Sitemap[number] = {
    url: `${base}/`,
    changeFrequency: "weekly",
    priority: 1,
  };
  const chapters = getChapters().map((c) => ({
    url: `${base}/read/${c.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));
  const pages = ["board", "credits"].map((p) => ({ url: `${base}/${p}`, changeFrequency: "weekly" as const, priority: 0.4 }));
  return [home, ...chapters, ...pages];
}
