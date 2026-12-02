import { ImageResponse } from "next/og";
import { story } from "@/story.config";

/**
 * The shared Open Graph / social card. Dark, typographic, on-brand with the
 * novel's binary motif — used for the site card and every chapter card so a
 * shared link always previews as something deliberate.
 *
 * Note: this renders through Satori, which requires an explicit `display` on
 * any element with more than one child. No custom font is loaded — the default
 * keeps the build dependency-free; the design leans on scale and colour.
 */

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

const INK = "#14161a";
const PAPER = "#e9ecf1";
const SOFT = "#8b93a0";
const ACCENT = "#e0a35c";

export function ogCard({ kicker, title }: { kicker: string; title: string }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          backgroundColor: INK,
          backgroundImage: `radial-gradient(120% 90% at 50% -20%, #1d2128, ${INK} 60%)`,
          color: PAPER,
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 26,
            letterSpacing: 8,
            textTransform: "uppercase",
            color: ACCENT,
          }}
        >
          {kicker}
        </div>

        <div
          style={{
            display: "flex",
            fontSize: title.length > 40 ? 66 : 84,
            fontWeight: 600,
            lineHeight: 1.04,
            letterSpacing: -1,
            maxWidth: 940,
          }}
        >
          {title}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            fontSize: 26,
            color: SOFT,
          }}
        >
          <div style={{ display: "flex" }}>by {story.author}</div>
          <div style={{ display: "flex", letterSpacing: 4 }}>
            {story.url.replace(/^https?:\/\//, "")}
          </div>
        </div>
      </div>
    ),
    { ...ogSize }
  );
}
