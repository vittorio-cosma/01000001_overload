import type { MetadataRoute } from "next";
import { story } from "@/story.config";

// Web app manifest — so a reader who "Adds to Home Screen" gets a titled,
// dark, standalone reading app rather than a browser tab.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: story.title,
    short_name: "Overload",
    description: story.description,
    start_url: "/",
    display: "standalone",
    background_color: "#14161a",
    theme_color: "#14161a",
    icons: [
      { src: "/icon", sizes: "32x32", type: "image/png" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
