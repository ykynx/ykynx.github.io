import type { Metadata } from "next";
import { ProjectsManager } from "@/components/admin/managers/ProjectsManager";

export const metadata: Metadata = { title: "Projects" };

export default function ProjectsPage() {
  return <ProjectsManager />;
}
