"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { useAdminAuth } from "@/components/admin/AdminAuthProvider";
import { AdminShell } from "@/components/admin/AdminShell";

export default function ProtectedAdminLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { configured, loading, session } = useAdminAuth();

  useEffect(() => {
    if (!loading && (!configured || !session)) {
      router.replace("/admin/login");
    }
  }, [configured, loading, session, router]);

  if (loading || !configured || !session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink">
        <div className="flex flex-col items-center gap-5 text-center">
          <BrandMark className="h-10 w-10 animate-pulse text-paper/80" />
          <div className="flex items-center gap-2.5 font-mono text-[0.6rem] uppercase tracking-[0.2em] text-muted">
            <LoaderCircle className="h-3.5 w-3.5 animate-spin text-ember" />
            {loading ? "Verifying session" : "Redirecting to sign in"}
          </div>
        </div>
      </div>
    );
  }

  return <AdminShell>{children}</AdminShell>;
}
