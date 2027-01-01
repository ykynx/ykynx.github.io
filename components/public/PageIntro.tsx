import Link from "next/link";
import { cn } from "@/lib/utils";

export function PageIntro({
  index,
  eyebrow,
  title,
  description,
  children,
  className,
}: {
  index: string;
  eyebrow: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("relative overflow-hidden pb-12 pt-36 md:pb-20 md:pt-44", className)}>
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_80%_10%,rgba(255,92,53,0.07),transparent_32%),radial-gradient(circle_at_12%_0%,rgba(188,235,255,0.045),transparent_30%)]" />
      <div className="shell">
        <div className="flex items-center gap-4 font-mono text-[0.62rem] uppercase tracking-[0.2em] text-dim">
          <span className="text-ember">{index}</span>
          <span className="h-px w-10 bg-white/20" />
          <span>{eyebrow}</span>
        </div>
        <h1 className="display mt-6 max-w-5xl text-balance text-[clamp(3.6rem,10vw,9rem)] text-paper">
          {title}
        </h1>
        {description && (
          <p className="mt-6 max-w-2xl text-pretty text-[1rem] leading-relaxed text-muted md:text-[1.08rem]">
            {description}
          </p>
        )}
        {children}
      </div>
    </header>
  );
}
