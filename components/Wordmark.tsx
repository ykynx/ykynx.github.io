"use client";

import Link from "next/link";
import { BrandMark } from "./BrandMark";
import { useI18n } from "./i18n/LanguageProvider";
import { cn } from "@/lib/utils";

function splitName(name: string): [string, string] {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length <= 1) return [words[0] || "Yanis", ""];
  return [words.slice(0, -1).join(" "), words[words.length - 1]];
}

export function Wordmark({
  name,
  className,
  markClassName,
  compact = false,
}: {
  name: string;
  className?: string;
  markClassName?: string;
  compact?: boolean;
}) {
  const { t } = useI18n();
  const [first, last] = splitName(name);
  return (
    <Link
      href="/"
      aria-label={t("footer.homeAria", { name })}
      className={cn("group inline-flex items-center gap-2.5 text-paper", className)}
    >
      <BrandMark
        className={cn(
          "transition-transform duration-500 ease-out group-hover:rotate-[-12deg]",
          markClassName,
        )}
      />
      {!compact && (
        <span className="font-serif text-[1.32rem] leading-none tracking-[-0.03em]">
          {first}
          {last ? (
            <>
              {" "}
              <em className="italic">{last}</em>
            </>
          ) : null}
          <span className="text-ember">.</span>
        </span>
      )}
    </Link>
  );
}
