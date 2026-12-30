import type { Metadata } from "next";
import { RealtimeClient } from "@/components/admin/analytics/RealtimeClient";

export const metadata: Metadata = { title: "Realtime visitors" };

export default function RealtimePage() {
  return <RealtimeClient />;
}
