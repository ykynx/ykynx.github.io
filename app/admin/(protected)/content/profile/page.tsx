import type { Metadata } from "next";
import { ProfileManager } from "@/components/admin/managers/ProfileManager";

export const metadata: Metadata = { title: "Personal information" };

export default function ProfilePage() {
  return <ProfileManager />;
}
