import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={cn("h-8 w-8 shrink-0", className)}
    >
      <circle cx="18" cy="18" r="9.5" stroke="currentColor" strokeWidth="1.25" opacity="0.9" />
      <ellipse
        cx="18"
        cy="18"
        rx="15.2"
        ry="5.6"
        transform="rotate(-32 18 18)"
        stroke="currentColor"
        strokeWidth="1.1"
        opacity="0.6"
      />
      <path d="M18 4.5V31.5" stroke="currentColor" strokeWidth="1.1" opacity="0.55" />
      <circle cx="28.2" cy="11.2" r="2.4" fill="var(--ember)" />
    </svg>
  );
}
