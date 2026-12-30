import type { Metadata } from "next";
import { JournalManager } from "@/components/admin/managers/JournalManager";

export const metadata: Metadata = { title: "Journal" };

export default function JournalPage() {
  return <JournalManager />;
}
