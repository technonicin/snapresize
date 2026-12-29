import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#23452f",
          borderRadius: 40,
          color: "#f5eddc",
          fontSize: 96,
          fontWeight: 800,
          border: "8px solid #ff7a59",
        }}
      >
        S
      </div>
    ),
    { ...size }
  );
}