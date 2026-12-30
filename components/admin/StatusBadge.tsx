import { cn } from "@/lib/utils";

type Tone = "neutral" | "success" | "warning" | "danger" | "info" | "ember";

const TONES: Record<Tone, string> = {
  neutral: "border-white/10 bg-white/[0.04] text-muted",
  success: "border-success/25 bg-success/10 text-success",
  warning: "border-amber/25 bg-amber/10 text-amber",
  danger: "border-danger/25 bg-danger/10 text-danger",
  info: "border-ion/20 bg-ion/10 text-ion",
  ember: "border-ember/25 bg-ember/10 text-ember",
};

const DOTS: Record<Tone, string> = {
  neutral: "bg-muted",
  success: "bg-success",
  warning: "bg-amber",
  danger: "bg-danger",
  info: "bg-ion",
  ember: "bg-ember",
};

export function StatusBadge({
  children,
  tone = "neutral",
  dot = false,
  className,
}: {
  children: React.ReactNode;
  tone?: Tone;
  dot?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 font-mono text-[0.56rem] uppercase tracking-[0.12em]",
        TONES[tone],
        className,
      )}
    >
      {dot && <span className={cn("h-1.5 w-1.5 rounded-full", DOTS[tone])} />}
      {children}
    </span>
  );
}
