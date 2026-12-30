"use client";

import { cn } from "@/lib/utils";

export function Toggle({
  checked,
  onChange,
  label,
  description,
  disabled = false,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
}) {
  return (
    <label className={cn("flex cursor-pointer items-start justify-between gap-4", disabled && "cursor-not-allowed opacity-60")}>
      <span className="min-w-0">
        <span className="block text-[0.8rem] font-medium text-paper/90">{label}</span>
        {description && <span className="mt-0.5 block text-[0.7rem] leading-relaxed text-dim">{description}</span>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative mt-0.5 inline-flex h-[1.35rem] w-[2.35rem] shrink-0 items-center rounded-full border transition duration-200",
          checked ? "border-ember/70 bg-ember/85" : "border-white/12 bg-white/[0.06]",
        )}
      >
        <span
          className={cn(
            "block h-[0.95rem] w-[0.95rem] rounded-full bg-paper shadow transition duration-200",
            checked ? "translate-x-[1.1rem]" : "translate-x-[0.2rem]",
          )}
        />
      </button>
    </label>
  );
}
