import { cn } from "@/lib/utils";

export function Panel({
  children,
  className,
  as: Tag = "div",
}: {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "section" | "article" | "aside";
}) {
  return <Tag className={cn("admin-card", className)}>{children}</Tag>;
}

export function PanelHeader({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-start justify-between gap-3 px-5 pb-4 pt-5", className)}>
      <div className="min-w-0">
        <h2 className="text-[0.9rem] font-semibold tracking-[-0.01em] text-paper">{title}</h2>
        {description && <p className="mt-1 text-[0.72rem] leading-relaxed text-dim">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
