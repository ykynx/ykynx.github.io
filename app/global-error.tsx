"use client";

import { useEffect } from "react";
import { reportClientError } from "@/lib/analytics-client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    reportClientError({
      message: error.message || "Global application error",
      stack: error.stack,
      digest: error.digest,
      severity: "critical",
    });
  }, [error]);

  return (
    <html lang="en">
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
            Application error
          </p>
          <h1 style={{ fontSize: "clamp(2.8rem, 8vw, 5.4rem)", lineHeight: 0.95, margin: "1.2rem 0" }}>
            Something slipped out of orbit.
          </h1>
          <p style={{ color: "#989ca0", lineHeight: 1.7 }}>
            The page could not be displayed. You can try loading it again.
          </p>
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
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
