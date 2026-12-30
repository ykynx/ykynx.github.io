import type { Metadata } from "next";
import { SocialManager } from "@/components/admin/managers/SocialManager";

export const metadata: Metadata = { title: "Social links" };

export default function SocialPage() {
  return <SocialManager />;
}
