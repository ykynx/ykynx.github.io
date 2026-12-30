"use client";

import { cn } from "@/lib/utils";

export function RangeTabs({
  value,
  onChange,
  options = [7, 30, 90],
  label = "Date range",
}: {
  value: number;
  onChange: (value: number) => void;
  options?: number[];
  label?: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex rounded-lg border border-white/[0.08] bg-white/[0.025] p-0.5"
    >
      {options.map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => onChange(option)}
          aria-pressed={value === option}
          className={cn(
            "rounded-md px-3 py-1.5 font-mono text-[0.58rem] uppercase tracking-[0.12em] transition",
            value === option
              ? "bg-paper text-ink"
              : "text-dim hover:bg-white/[0.05] hover:text-paper",
          )}
        >
          {option}d
        </button>
      ))}
    </div>
  );
}
