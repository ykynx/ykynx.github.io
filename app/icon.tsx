import { ImageResponse } from "next/og";

export const dynamic = "force-static";
export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 64,
          height: 64,
          display: "flex",
          position: "relative",
          alignItems: "center",
          justifyContent: "center",
          background: "#050607",
          borderRadius: 14,
        }}
      >
        <div
          style={{
            position: "absolute",
            width: 34,
            height: 34,
            borderRadius: 999,
            border: "2px solid #f1ede4",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 52,
            height: 18,
            borderRadius: 999,
            border: "2px solid rgba(241,237,228,0.75)",
            transform: "rotate(-32deg)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 11,
            height: 11,
            borderRadius: 999,
            background: "#ff5c35",
            right: 8,
            top: 13,
            display: "flex",
          }}
        />
      </div>
    ),
    { ...size },
  );
}
