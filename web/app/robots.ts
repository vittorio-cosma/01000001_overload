import type { MetadataRoute } from "next";
import { story } from "@/story.config";

export default function robots(): MetadataRoute.Robots {
  const base = story.url.replace(/\/$/, "");
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
