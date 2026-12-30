"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useReportWebVitals } from "next/web-vitals";
import { collectPageview, reportVital } from "@/lib/analytics-client";

export function Telemetry() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;
    collectPageview(pathname);
  }, [pathname]);

  useReportWebVitals((metric) => {
    const value = metric.name === "CLS" ? metric.value : metric.value;
    reportVital(metric.name, value, metric.rating || "", window.location.pathname);
  });

  return null;
}
