import { ImageResponse } from "next/og";
import { getPublicSettings } from "@/lib/public-data";
import { SITE_URL } from "@/lib/supabase";

export const dynamic = "force-static";
export const alt = "Personal Universe — a personal digital universe";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const settings = await getPublicSettings();
  const siteUrl = (settings.siteUrl || SITE_URL).replace(/^https?:\/\//, "");
  const words = settings.ownerName.trim().split(/\s+/).filter(Boolean);
  const firstName = words.length > 1 ? words.slice(0, -1).join(" ") : settings.ownerName;
  const lastName = words.length > 1 ? words[words.length - 1] : "";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          overflow: "hidden",
          background: "#050607",
          color: "#f1ede4",
          fontFamily: "Georgia, serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            width: 560,
            height: 560,
            borderRadius: 999,
            border: "2px solid rgba(241,237,228,0.24)",
            right: -80,
            top: 10,
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 690,
            height: 220,
            borderRadius: 999,
            border: "2px solid rgba(255,92,53,0.7)",
            right: -190,
            top: 185,
            transform: "rotate(-32deg)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 18,
            height: 430,
            background: "rgba(241,237,228,0.13)",
            right: 292,
            top: 100,
            transform: "rotate(18deg)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 22,
            height: 22,
            borderRadius: 999,
            background: "#ff5c35",
            right: 250,
            top: 106,
            display: "flex",
          }}
        />

        <div
          style={{
            width: "100%",
            height: "100%",
            padding: "58px 68px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            position: "relative",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div
              style={{
                display: "flex",
                fontFamily: "Arial, sans-serif",
                fontSize: 17,
                letterSpacing: 4,
                color: "#989ca0",
              }}
            >
              {String(settings.heroEyebrow || "PERSONAL DIGITAL UNIVERSE").toUpperCase()}
            </div>
            <div
              style={{
                display: "flex",
                fontFamily: "Arial, sans-serif",
                fontSize: 17,
                letterSpacing: 2,
                color: "#989ca0",
              }}
            >
              {siteUrl}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", maxWidth: 790 }}>
            <div
              style={{
                display: "flex",
                fontFamily: "Arial, sans-serif",
                fontSize: 15,
                letterSpacing: 5,
                color: "#ff5c35",
                marginBottom: 16,
              }}
            >
              {String(settings.siteTitle).toUpperCase()}
            </div>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                fontSize: 128,
                lineHeight: 0.92,
                letterSpacing: -5,
              }}
            >
              <span>{firstName}</span>
              {lastName ? (
                <span style={{ fontStyle: "italic", marginLeft: 24 }}>{lastName}</span>
              ) : null}
            </div>
            <div
              style={{
                display: "flex",
                marginTop: 26,
                fontFamily: "Arial, sans-serif",
                fontSize: 25,
                lineHeight: 1.45,
                color: "#b9b6af",
                maxWidth: 650,
              }}
            >
              {settings.heroDescriptor || settings.metaDescription}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              fontFamily: "Arial, sans-serif",
              fontSize: 15,
              letterSpacing: 3,
              color: "#989ca0",
            }}
          >
            WORK · EXPERIMENTS · WRITING · A LIVING PORTRAIT
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
