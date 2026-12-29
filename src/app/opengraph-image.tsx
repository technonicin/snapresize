import { ImageResponse } from "next/og";

export const alt =
  "SnapResize — Free Online Photo Resizer, Cropper & KB Compressor";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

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
          background: "#f5eddc",
          padding: 72,
          color: "#23452f",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 68,
              height: 68,
              borderRadius: 18,
              background: "#23452f",
              color: "#f5eddc",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 38,
              fontWeight: 800,
              border: "4px solid #ff7a59",
            }}
          >
            S
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 40,
              fontWeight: 800,
              letterSpacing: "-0.02em",
            }}
          >
            SnapResize
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 64,
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
              maxWidth: 1020,
            }}
          >
            <span style={{ display: "flex" }}>Resize, Crop &amp; Compress</span>
            <span style={{ display: "flex", color: "#ff7a59" }}>
              Photos to Exact Size &amp; KB
            </span>
          </div>
          <div style={{ display: "flex", fontSize: 28, opacity: 0.82, maxWidth: 960 }}>
            px / cm / mm / in • 200 &amp; 300 DPI • Passport, SSC, UPSC, PAN &amp; Signatures
          </div>
        </div>

        <div style={{ display: "flex", gap: 16 }}>
          {["No Uploads", "Exact KB Limits", "Name & Date Stamp", "PDF Export"].map(
            (chip) => (
              <div
                key={chip}
                style={{
                  display: "flex",
                  background: "#23452f",
                  color: "#f5eddc",
                  padding: "12px 24px",
                  borderRadius: 999,
                  fontSize: 22,
                  fontWeight: 600,
                }}
              >
                {chip}
              </div>
            )
          )}
        </div>
      </div>
    ),
    { ...size }
  );
}