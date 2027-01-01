"use client";

import { useEffect, useState } from "react";
import { reportClientError } from "@/lib/analytics-client";
import {
  DEFAULT_LOCALE,
  LOCALE_META,
  LOCALE_STORAGE_KEY,
  isLocale,
  translate,
  type Locale,
} from "@/lib/i18n";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [locale, setLocale] = useState<Locale>(DEFAULT_LOCALE);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (isLocale(stored)) setLocale(stored);
    } catch {
      // Ignore unavailable storage.
    }
  }, []);

  useEffect(() => {
    reportClientError({
      message: error.message || "Global application error",
      stack: error.stack,
      digest: error.digest,
      severity: "critical",
    });
  }, [error]);

  const meta = LOCALE_META[locale];
  const t = (key: Parameters<typeof translate>[1]) => translate(locale, key);

  return (
    <html lang={meta.htmlLang} dir={meta.dir}>
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#050607",
          color: "#f1ede4",
          fontFamily: "Georgia, serif",
          padding: "2rem",
          direction: meta.dir,
        }}
      >
        <div style={{ maxWidth: 620 }}>
          <p
            style={{
              fontFamily: "monospace",
              fontSize: 11,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "#ff5c35",
            }}
          >
            {t("globalError.eyebrow")}
          </p>
          <h1 style={{ fontSize: "clamp(2.8rem, 8vw, 5.4rem)", lineHeight: 0.95, margin: "1.2rem 0" }}>
            {t("globalError.title")}
          </h1>
          <p style={{ color: "#989ca0", lineHeight: 1.7 }}>{t("globalError.body")}</p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: "1.8rem",
              border: 0,
              borderRadius: 999,
              padding: "0.85rem 1.4rem",
              background: "#f1ede4",
              color: "#050607",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {t("globalError.retry")}
          </button>
        </div>
      </body>
    </html>
  );
}
