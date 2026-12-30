"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";

export function RedirectTo({ href, label }: { href: string; label: string }) {
  const router = useRouter();

  useEffect(() => {
    router.replace(href);
  }, [href, router]);

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-center">
      <LoaderCircle className="h-5 w-5 animate-spin text-ember" />
      <p className="font-mono text-[0.58rem] uppercase tracking-[0.18em] text-dim">
        Opening {label}
      </p>
      <Link href={href} className="text-xs text-muted underline underline-offset-4 hover:text-paper">
        Continue
      </Link>
    </div>
  );
}
