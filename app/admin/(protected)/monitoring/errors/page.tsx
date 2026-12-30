import type { Metadata } from "next";
import { ErrorsClient } from "@/components/admin/monitoring/ErrorsClient";

export const metadata: Metadata = { title: "Error tracking" };

export default function ErrorsPage() {
  return <ErrorsClient />;
}
