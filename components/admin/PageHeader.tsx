import { cn } from "@/lib/utils";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-6 flex flex-wrap items-end justify-between gap-4 md:mb-7", className)}>
      <div className="min-w-0 max-w-3xl">
        {eyebrow && (
          <p className="font-mono text-[0.55rem] uppercase tracking-[0.2em] text-ember">{eyebrow}</p>
        )}
        <h2 className="mt-1.5 text-[1.45rem] font-semibold tracking-[-0.03em] text-paper md:text-[1.7rem]">
          {title}
        </h2>
        {description && (
          <p className="mt-1.5 text-[0.8rem] leading-relaxed text-muted">{description}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}
