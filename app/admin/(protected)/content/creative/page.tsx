import type { Metadata } from "next";
import { CreativeManager } from "@/components/admin/managers/CreativeManager";

export const metadata: Metadata = { title: "Creative" };

export default function CreativePage() {
  return <CreativeManager />;
}
