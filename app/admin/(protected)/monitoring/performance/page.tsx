import type { Metadata } from "next";
import { PerformanceClient } from "@/components/admin/monitoring/PerformanceClient";

export const metadata: Metadata = { title: "Performance" };

export default function PerformancePage() {
  return <PerformanceClient />;
}
