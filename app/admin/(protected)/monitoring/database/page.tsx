import type { Metadata } from "next";
import { DatabaseClient } from "@/components/admin/monitoring/DatabaseClient";

export const metadata: Metadata = { title: "Database" };

export default function DatabasePage() {
  return <DatabaseClient />;
}
