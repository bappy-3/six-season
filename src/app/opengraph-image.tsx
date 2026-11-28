import { ImageResponse } from "next/og";

export const alt = "Made in Six Season: connecting Bangladeshi manufacturers to global markets. Demonstration site.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const segment = (rotation: number) => (
  <path
    key={rotation}
    d="M 21.49 1.06 A 19 19 0 0 1 35.65 9.24 L 31.13 12.35 A 13.5 13.5 0 0 0 21.06 6.54 Z"
    fill="#ffffff"
    transform={`rotate(${rotation} 20 20)`}
  />
);

/** The preview shown when the link is shared. */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "#06382b",
          color: "#ffffff",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <svg width="120" height="120" viewBox="0 0 40 40">
            {[0, 60, 120, 180, 240, 300].map(segment)}
            <circle cx="20" cy="20" r="9" fill="#bb1c2a" />
          </svg>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 28, letterSpacing: 10, color: "#acd9c7" }}>MADE IN</div>
            <div style={{ fontSize: 64, fontWeight: 700 }}>SIX SEASON</div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ fontSize: 60, fontWeight: 700, lineHeight: 1.15, maxWidth: 940 }}>
            Connecting Bangladeshi manufacturers to global markets
          </div>
          <div style={{ fontSize: 30, color: "#d5ede3" }}>
            From Bangladesh to the world. Demonstration site with sample data.
          </div>
        </div>
      </div>
    ),
    size,
  );
}
