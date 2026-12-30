import type { Metadata } from "next";
import { SecurityClient } from "@/components/admin/security/SecurityClient";

export const metadata: Metadata = { title: "Security" };

export default function SecurityPage() {
  return <SecurityClient />;
}
