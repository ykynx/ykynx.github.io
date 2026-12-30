import { redirect } from "next/navigation";

export default function MonitoringIndexPage() {
  redirect("/admin/monitoring/performance");
}
