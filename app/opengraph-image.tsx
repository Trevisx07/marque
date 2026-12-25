import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Marque: resume and marriage biodata maker";

const sheet = (top: number) => ({
  position: "absolute" as const,
  left: 40,
  top,
  width: 400,
  height: 560,
  background: "#fff",
  display: "flex",
  flexDirection: "column" as const,
  padding: 36,
  gap: 16,
});

const bars = (color: string) =>
  [190, 110, 0, 300, 280, 310, 0, 240, 300, 270].map((width, i) => (
    <div
      key={i}
      style={{
        width,
        height: i === 0 ? 24 : 10,
        background: i < 2 ? color : "#d8dde8",
      }}
    />
  ));

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#fff" }}>
        <div
          style={{
            width: 600,
            padding: 64,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            color: "#14171f",
          }}
        >
          <div style={{ fontSize: 36, fontWeight: 700 }}>Marque</div>
          <div style={{ fontSize: 68, lineHeight: 1, letterSpacing: -2.5, fontWeight: 700 }}>
            The two documents that introduce you
          </div>
          <div style={{ fontSize: 28, color: "#565e70" }}>
            Free resume and biodata maker
          </div>
        </div>
        <div style={{ width: 300, display: "flex", position: "relative", overflow: "hidden", background: "#2440d8" }}>
          <div style={sheet(80)}>{bars("#2440d8")}</div>
        </div>
        <div style={{ width: 300, display: "flex", position: "relative", overflow: "hidden", background: "#a3183f" }}>
          <div style={sheet(170)}>{bars("#a3183f")}</div>
        </div>
      </div>
    ),
    size
  );
}
