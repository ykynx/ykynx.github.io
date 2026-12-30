import { ImageResponse } from "next/og";

export const dynamic = "force-static";
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 180,
          height: 180,
          display: "flex",
          position: "relative",
          alignItems: "center",
          justifyContent: "center",
          background: "#050607",
        }}
      >
        <div
          style={{
            position: "absolute",
            width: 98,
            height: 98,
            borderRadius: 999,
            border: "5px solid #f1ede4",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 150,
            height: 50,
            borderRadius: 999,
            border: "5px solid rgba(241,237,228,0.72)",
            transform: "rotate(-32deg)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 28,
            height: 28,
            borderRadius: 999,
            background: "#ff5c35",
            right: 22,
            top: 34,
            display: "flex",
          }}
        />
      </div>
    ),
    { ...size },
  );
}
