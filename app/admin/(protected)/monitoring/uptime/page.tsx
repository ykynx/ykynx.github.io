import type { Metadata } from "next";
import { UptimeClient } from "@/components/admin/monitoring/UptimeClient";

export const metadata: Metadata = { title: "Uptime" };

export default function UptimePage() {
  return <UptimeClient />;
}
