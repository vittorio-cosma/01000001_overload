import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

// A ring mark on ink — echoes the reader's ◌ glyph without depending on a font.
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#14161a",
        }}
      >
        <div
          style={{
            width: 18,
            height: 18,
            borderRadius: 9999,
            border: "3px solid #e0a35c",
          }}
        />
      </div>
    ),
    { ...size }
  );
}
