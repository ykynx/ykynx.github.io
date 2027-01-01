import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BrandMark } from "../BrandMark";

export function EmptyState({
  eyebrow = "Nothing here yet",
  title,
  description,
  action,
  compact = false,
}: {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: { label: React.ReactNode; href: string };
  compact?: boolean;
}) {
  return (
    <div
      className={`panel relative overflow-hidden ${
        compact ? "p-8 md:p-10" : "p-10 md:p-16"
      }`}
    >
      <div className="pointer-events-none absolute -end-16 -top-20 h-64 w-64 rounded-full border border-white/10" />
      <div className="pointer-events-none absolute -end-4 -top-4 h-40 w-40 rounded-full border border-ember/30" />
      <BrandMark className="h-9 w-9 text-paper/60" />
      <p className="eyebrow mt-8 text-dim">{eyebrow}</p>
      <h3 className="display mt-4 max-w-xl text-balance text-[clamp(2rem,4vw,3.2rem)] text-paper">
        {title}
      </h3>
      {description && (
        <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted">{description}</p>
      )}
      {action && (
        <Link href={action.href} className="btn btn-outline mt-7">
          {action.label}
          <ArrowUpRight className="dir-flip h-3.5 w-3.5" />
        </Link>
      )}
    </div>
  );
}
