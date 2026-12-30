import type { Metadata } from "next";
import { MessagesManager } from "@/components/admin/managers/MessagesManager";

export const metadata: Metadata = { title: "Messages" };

export default function MessagesPage() {
  return <MessagesManager />;
}
