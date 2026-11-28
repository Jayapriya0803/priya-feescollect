import { ImageResponse } from "next/og";

export const size = { width: 512, height: 512 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: "#4338ca", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: 300, height: 340, background: "#fff", borderRadius: 28, display: "flex", flexDirection: "column", padding: "44px 40px", gap: 26 }}>
          <div style={{ height: 30, width: "70%", background: "#4338ca", borderRadius: 8 }} />
          <div style={{ height: 22, width: "100%", background: "#c7d2fe", borderRadius: 6 }} />
          <div style={{ height: 22, width: "100%", background: "#c7d2fe", borderRadius: 6 }} />
          <div style={{ height: 22, width: "80%", background: "#c7d2fe", borderRadius: 6 }} />
          <div style={{ height: 34, width: "55%", background: "#f5b942", borderRadius: 8, marginTop: 6 }} />
        </div>
      </div>
    ),
    size,
  );
}
