import type { Metadata } from "next";
import { ActivityLogClient } from "@/components/admin/security/ActivityLogClient";

export const metadata: Metadata = { title: "Activity log" };

export default function ActivityLogPage() {
  return <ActivityLogClient />;
}
