import { ogCard, ogSize, ogContentType } from "@/lib/og";
import { story } from "@/story.config";

export const alt = `${story.title} — ${story.description}`;
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogCard({ kicker: "A novel", title: story.title });
}
