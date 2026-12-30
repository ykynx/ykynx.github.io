"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { useAdminAuth } from "@/components/admin/AdminAuthProvider";

export default function AdminIndexPage() {
  const router = useRouter();
  const { configured, loading, session } = useAdminAuth();

  useEffect(() => {
    if (loading) return;
    router.replace(configured && session ? "/admin/dashboard" : "/admin/login");
  }, [configured, loading, session, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink">
      <div className="flex flex-col items-center gap-4">
        <BrandMark className="h-9 w-9 text-paper/80" />
        <div className="flex items-center gap-2.5 font-mono text-[0.58rem] uppercase tracking-[0.18em] text-muted">
          <LoaderCircle className="h-3.5 w-3.5 animate-spin text-ember" />
          Opening Control Center
        </div>
      </div>
    </div>
  );
}
