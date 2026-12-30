import type { Metadata } from "next";
import { BackupsClient } from "@/components/admin/security/BackupsClient";

export const metadata: Metadata = { title: "Backups" };

export default function BackupsPage() {
  return <BackupsClient />;
}
