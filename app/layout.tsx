import type { Metadata, Viewport } from "next";
import {
  Instrument_Serif,
  JetBrains_Mono,
  Manrope,
  Noto_Sans_Arabic,
} from "next/font/google";
import { getPublicSettings } from "@/lib/public-data";
import { BASE_PATH, SITE_URL } from "@/lib/supabase";
import { ogImage } from "@/lib/seo";
import "./globals.css";

const instrument = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

const arabic = Noto_Sans_Arabic({
  subsets: ["arabic"],
  variable: "--font-arabic",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#050607",
  colorScheme: "dark",
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSettings();
  const title = `${settings.ownerName} — ${settings.siteTitle}`;
  const siteUrl = (settings.siteUrl || SITE_URL).replace(/\/+$/, "");

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: title,
      template: `%s — ${settings.ownerName}`,
    },
    description: settings.metaDescription,
    applicationName: settings.siteTitle,
    verification: {
      google: "MsZRulqQnIL-nvV3QgzkrFjzpbfXIbLVwhJ30VxM2Pc",
    },
    authors: [{ name: settings.ownerName, url: siteUrl }],
    creator: settings.ownerName,
    publisher: settings.ownerName,
    icons: {
      icon: [{ url: `${BASE_PATH}/favicon.png`, type: "image/png", sizes: "64x64" }],
      shortcut: [{ url: `${BASE_PATH}/favicon.png`, type: "image/png" }],
      apple: [{ url: `${BASE_PATH}/apple-touch-icon.png`, sizes: "180x180", type: "image/png" }],
    },
    openGraph: {
      type: "website",
      siteName: settings.siteTitle,
      title,
      description: settings.metaDescription,
      url: siteUrl,
      locale: "en_US",
      images: ogImage(`${settings.ownerName} — ${settings.siteTitle}`),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: settings.metaDescription,
      images: [`${BASE_PATH}/og-image.png`],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large" },
    },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${instrument.variable} ${manrope.variable} ${jetbrains.variable} ${arabic.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
