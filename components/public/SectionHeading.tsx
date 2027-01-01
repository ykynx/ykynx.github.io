import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  align = "left",
  className,
}: {
  eyebrow: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: { label: React.ReactNode; href: string };
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-6 md:flex-row md:items-end md:justify-between",
        align === "center" && "md:flex-col md:items-center md:text-center",
        className,
      )}
    >
      <div className={cn("max-w-3xl", align === "center" && "mx-auto")}>
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="display mt-4 text-balance text-[clamp(2.8rem,6vw,5.4rem)] text-paper">
          {title}
        </h2>
        {description && (
          <p className="mt-5 max-w-xl text-pretty text-[0.98rem] leading-relaxed text-muted">
            {description}
          </p>
        )}
      </div>
      {action && (
        <Link href={action.href} className="link-underline shrink-0 text-sm text-paper">
          {action.label}
          <ArrowRight className="dir-flip h-3.5 w-3.5" />
        </Link>
      )}
    </div>
  );
}
