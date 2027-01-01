"use client";

import Image from "next/image";
import type { Project } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useI18n } from "../i18n/LanguageProvider";

export function ProjectCover({
  project,
  index = 0,
  className,
  priority = false,
}: {
  project: Project;
  index?: number;
  className?: string;
  priority?: boolean;
}) {
  const { t } = useI18n();
  const image = project.images[0];
  const number = String(index + 1).padStart(2, "0");

  return (
    <div className={cn("project-pattern relative overflow-hidden bg-slate", className)}>
      {image ? (
        <>
          <Image
            src={image}
            alt={t("projects.coverAlt", { name: project.name })}
            fill
            priority={priority}
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-transparent to-transparent" />
        </>
      ) : (
        <>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_72%_34%,rgba(255,92,53,0.16),transparent_36%),radial-gradient(circle_at_20%_15%,rgba(188,235,255,0.09),transparent_35%)]" />
          <svg
            viewBox="0 0 480 360"
            aria-hidden="true"
            className="absolute inset-0 h-full w-full"
            fill="none"
          >
            <circle cx="316" cy="152" r="82" stroke="#f1ede4" strokeOpacity="0.24" strokeWidth="1.2" />
            <ellipse
              cx="316"
              cy="152"
              rx="146"
              ry="48"
              transform="rotate(-30 316 152)"
              stroke="#ff5c35"
              strokeOpacity="0.7"
              strokeWidth="1.4"
            />
            <ellipse
              cx="316"
              cy="152"
              rx="116"
              ry="38"
              transform="rotate(34 316 152)"
              stroke="#f1ede4"
              strokeOpacity="0.16"
              strokeWidth="1"
            />
            <path d="M316 46V258" stroke="#f1ede4" strokeOpacity="0.16" strokeWidth="1" />
            <circle cx="416" cy="92" r="5" fill="#ff5c35" />
          </svg>

          <div className="absolute start-6 top-6 flex items-center gap-3">
            <span className="font-mono text-[0.62rem] tracking-[0.2em] text-ember">{number}</span>
            <span className="h-px w-8 bg-white/20" />
            <span className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-paper/45">
              {t("projects.label")}
            </span>
          </div>

          <div className="absolute inset-x-6 bottom-6 flex items-end justify-between gap-4">
            <span className="max-w-[70%] font-serif text-[clamp(2rem,4vw,3.4rem)] leading-[0.95] tracking-[-0.03em] text-paper/90">
              {project.name}
            </span>
            <span className="font-serif text-[4.5rem] leading-none text-paper/[0.08] md:text-[6rem]">
              {number}
            </span>
          </div>
        </>
      )}
    </div>
  );
}
