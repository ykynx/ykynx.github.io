import type { Metadata, Viewport } from "next";
import { Instrument_Serif, JetBrains_Mono, Manrope } from "next/font/google";
import { getPublicSettings } from "@/lib/public-data";
import { SITE_URL } from "@/lib/supabase";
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

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#050607",
  colorScheme: "dark",
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSettings();
  const title =
    settings.ownerName === "Your Name"
      ? settings.siteTitle
      : `${settings.ownerName} — ${settings.siteTitle}`;
  const siteUrl = (settings.siteUrl || SITE_URL).replace(/\/+$/, "");

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: title,
      template: `%s — ${settings.ownerName}`,
    },
    description: settings.metaDescription,
    applicationName: settings.siteTitle,
    authors: [{ name: settings.ownerName, url: siteUrl }],
    creator: settings.ownerName,
    publisher: settings.ownerName,
    openGraph: {
      type: "website",
      siteName: settings.siteTitle,
      title,
      description: settings.metaDescription,
      url: siteUrl,
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: settings.metaDescription,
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
      className={`${instrument.variable} ${manrope.variable} ${jetbrains.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
