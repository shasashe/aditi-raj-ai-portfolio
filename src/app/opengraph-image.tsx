import { ImageResponse } from "next/og";

export const alt = "Aditi Raj — Intelligence in Motion";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  const dots = Array.from({ length: 140 }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / 140, r = Math.sqrt(1 - y * y), a = i * 2.39996;
    return { x: 930 + Math.cos(a) * r * 200, y: 315 + y * 200, s: Math.sin(a) > 0 ? 10 : 5 };
  });
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#970747", color: "#ffffff", position: "relative" }}>
        {dots.map((d, i) => <div key={i} style={{ position: "absolute", left: d.x, top: d.y, width: d.s, height: d.s, borderRadius: 99, background: ["#f3c9da", "#ffffff", "#e0699d", "#f3c9da"][i % 4] }} />)}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, width: 720 }}>
          <div style={{ fontSize: 24, letterSpacing: 6 }}>INTELLIGENCE IN MOTION</div>
          <div style={{ fontSize: 112, marginTop: 24 }}>Aditi Raj</div>
          <div style={{ fontSize: 34, marginTop: 24, color: "#f3c9da" }}>AI Engineer · AI for Sustainability and ESG · Applied Research</div>
        </div>
      </div>
    ),
    size,
  );
}
