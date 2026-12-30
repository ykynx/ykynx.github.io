import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "default",
  className,
}: {
  label: string;
  value: React.ReactNode;
  hint?: string;
  icon?: LucideIcon;
  tone?: "default" | "neutral" | "ember" | "ion" | "success" | "warning" | "danger";
  className?: string;
}) {
  const iconTone = {
    default: "border-white/[0.08] bg-white/[0.035] text-muted",
    neutral: "border-white/[0.08] bg-white/[0.035] text-muted",
    ember: "border-ember/25 bg-ember/10 text-ember",
    ion: "border-ion/20 bg-ion/10 text-ion",
    success: "border-success/25 bg-success/10 text-success",
    warning: "border-amber/25 bg-amber/10 text-amber",
    danger: "border-danger/25 bg-danger/10 text-danger",
  }[tone];

  return (
    <div
      className={cn(
        "admin-card group relative overflow-hidden p-4 transition duration-300 hover:border-white/[0.14] md:p-5",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="font-mono text-[0.57rem] uppercase tracking-[0.16em] text-dim">{label}</p>
        {Icon && (
          <span
            className={cn(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition duration-300 group-hover:scale-105",
              iconTone,
            )}
          >
            <Icon className="h-3.5 w-3.5" />
          </span>
        )}
      </div>
      <div className="mt-4 text-[1.75rem] font-semibold leading-none tracking-[-0.035em] text-paper md:text-[2rem]">
        {value}
      </div>
      {hint && <p className="mt-2.5 text-[0.7rem] leading-relaxed text-dim">{hint}</p>}
    </div>
  );
}
