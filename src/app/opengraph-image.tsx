import { ImageResponse } from "next/og";
import { SITE_DESCRIPTION, SITE_NAME } from "@/src/lib/site";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          background: "#f8fafc",
          width: "100%",
          height: "100%",
          display: "flex",
          padding: 72,
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            border: "1px solid #dbe3ef",
            borderRadius: 36,
            background: "#ffffff",
            padding: 56,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
            <div
              style={{
                width: 96,
                height: 96,
                borderRadius: 28,
                background: "#2563eb",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                fontSize: 42,
                fontWeight: 800,
              }}
            >
              AI
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: 54, fontWeight: 800, color: "#0f172a", letterSpacing: -2 }}>{SITE_NAME}</div>
              <div style={{ marginTop: 8, fontSize: 24, color: "#2563eb", fontWeight: 700 }}>
                Daily AI briefing for builders
              </div>
            </div>
          </div>
          <div style={{ maxWidth: 900, fontSize: 44, lineHeight: 1.15, color: "#0f172a", fontWeight: 800 }}>
            Know what changed in AI, what matters, and what to try next.
          </div>
          <div style={{ maxWidth: 960, fontSize: 24, lineHeight: 1.4, color: "#475569" }}>{SITE_DESCRIPTION}</div>
        </div>
      </div>
    ),
    size
  );
}
