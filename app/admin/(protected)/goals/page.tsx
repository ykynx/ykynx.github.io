import type { Metadata } from "next";
import { GoalsManager } from "@/components/admin/managers/GoalsManager";

export const metadata: Metadata = { title: "Goals" };

export default function GoalsPage() {
  return <GoalsManager />;
}
