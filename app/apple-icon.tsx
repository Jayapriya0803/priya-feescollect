import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: "#4338ca", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: 106, height: 120, background: "#fff", borderRadius: 10, display: "flex", flexDirection: "column", padding: "15px 14px", gap: 9 }}>
          <div style={{ height: 11, width: "70%", background: "#4338ca", borderRadius: 3 }} />
          <div style={{ height: 8, width: "100%", background: "#c7d2fe", borderRadius: 2 }} />
          <div style={{ height: 8, width: "100%", background: "#c7d2fe", borderRadius: 2 }} />
          <div style={{ height: 8, width: "80%", background: "#c7d2fe", borderRadius: 2 }} />
          <div style={{ height: 12, width: "55%", background: "#f5b942", borderRadius: 8, marginTop: 2 }} />
        </div>
      </div>
    ),
    size,
  );
}
