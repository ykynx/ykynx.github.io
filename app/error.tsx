"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { reportClientError } from "@/lib/analytics-client";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    reportClientError({
      message: error.message || "Unhandled application error",
      stack: error.stack,
      digest: error.digest,
      route: typeof window !== "undefined" ? window.location.pathname : "",
    });
  }, [error]);

  return (
    <section className="relative flex min-h-[80svh] items-center overflow-hidden pb-24 pt-36">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_70%_30%,rgba(255,92,53,0.1),transparent_34%)]" />
      <div className="shell">
        <p className="eyebrow text-ember">Interrupted signal</p>
        <h1 className="display mt-6 max-w-3xl text-balance text-[clamp(3rem,8vw,6.8rem)] text-paper">
          Something slipped <em className="italic">out of orbit.</em>
        </h1>
        <p className="mt-6 max-w-xl text-[1rem] leading-relaxed text-muted">
          An unexpected error interrupted this page. Try again, or return to the beginning.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <button type="button" onClick={reset} className="btn btn-primary">
            <RotateCcw className="h-3.5 w-3.5" />
            Try again
          </button>
          <Link href="/" className="btn btn-outline">
            Return home
          </Link>
        </div>
      </div>
    </section>
  );
}
