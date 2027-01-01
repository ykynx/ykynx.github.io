"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowRight } from "lucide-react";
import type { SiteSettings, SocialLink } from "@/lib/types";
import { DEFAULT_SETTINGS } from "@/lib/defaults";
import { HeroFallback } from "./HeroFallback";
import { SocialLinks } from "../SocialLinks";
import { useI18n } from "../i18n/LanguageProvider";

function nameLines(name: string): [string, string] {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length <= 1) return [words[0] || "Yanis", ""];
  return [words.slice(0, -1).join(" "), words[words.length - 1]];
}

export function Hero({
  settings,
  socials,
  videoSrc,
}: {
  settings: SiteSettings;
  socials: SocialLink[];
  videoSrc?: string | null;
}) {
  const reducedMotion = useReducedMotion() ?? false;
  const { t } = useI18n();
  const [first, last] = nameLines(settings.ownerName);
  const ease = [0.22, 1, 0.36, 1] as const;
  const exploreHref = settings.sections.projects
    ? "/projects"
    : settings.sections.about
      ? "/about"
      : settings.sections.creative
        ? "/creative"
        : settings.sections.journal
          ? "/journal"
          : "#discover";

  const eyebrow =
    !settings.heroEyebrow || settings.heroEyebrow.trim() === DEFAULT_SETTINGS.heroEyebrow
      ? t("home.heroFallbackEyebrow")
      : settings.heroEyebrow;
  const descriptor =
    !settings.heroDescriptor || settings.heroDescriptor.trim() === DEFAULT_SETTINGS.heroDescriptor
      ? t("home.heroFallbackDescriptor")
      : settings.heroDescriptor;
  const exploreLabel =
    !settings.exploreLabel || settings.exploreLabel.trim() === DEFAULT_SETTINGS.exploreLabel
      ? t("home.explore")
      : settings.exploreLabel;
  const contactLabel =
    !settings.contactLabel || settings.contactLabel.trim() === DEFAULT_SETTINGS.contactLabel
      ? t("nav.contact")
      : settings.contactLabel;

  const enter = (delay: number) =>
    reducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 26 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.85, delay, ease },
        };

  return (
    <section
      aria-label={t("home.heroAria")}
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-ink"
    >
      {videoSrc ? (
        <video
          className="pointer-events-none absolute inset-0 -z-20 h-full w-full object-cover"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          tabIndex={-1}
          disablePictureInPicture
          ref={(node) => {
            if (node) node.muted = true;
          }}
          onPlay={(event) => {
            event.currentTarget.muted = true;
          }}
          onVolumeChange={(event) => {
            if (!event.currentTarget.muted) event.currentTarget.muted = true;
          }}
        >
          <source src={videoSrc} />
        </video>
      ) : (
        <div className="pointer-events-none absolute inset-0 -z-20 opacity-80" aria-hidden="true">
          <HeroFallback />
        </div>
      )}
      <div className="hero-video-scrim pointer-events-none absolute inset-0 -z-10" />

      <div className="shell relative z-10 flex flex-1 flex-col justify-end pb-8 pt-32 md:justify-center md:pb-16 md:pt-28">
        <div className="pointer-events-none max-w-[760px]">
          <motion.p {...enter(0.15)} className="eyebrow text-paper/60">
            {eyebrow}
          </motion.p>

          <h1 className="display mt-7 text-paper text-[clamp(4.2rem,12.8vw,11.4rem)] md:text-[clamp(5.2rem,9.6vw,10.4rem)]">
            <motion.span {...enter(0.25)} className="block">
              {first}
              {!last && <span className="text-ember">.</span>}
            </motion.span>
            {last ? (
              <motion.span {...enter(0.37)} className="block ps-[0.07em] italic text-paper">
                {last}
                <span className="not-italic text-ember">.</span>
              </motion.span>
            ) : null}
          </h1>

          <motion.p
            {...enter(0.5)}
            className="mt-7 max-w-[31rem] text-pretty text-[1.02rem] leading-relaxed text-paper/68 md:text-[1.1rem]"
          >
            {descriptor}
          </motion.p>

          <motion.div
            {...enter(0.62)}
            className="pointer-events-auto mt-9 flex flex-wrap items-center gap-3"
          >
            <Link href={exploreHref} className="btn btn-primary">
              {exploreLabel}
              <ArrowRight className="dir-flip h-3.5 w-3.5" />
            </Link>
            {settings.sections.contact && (
              <Link href="/contact" className="btn btn-outline backdrop-blur-sm">
                {contactLabel}
              </Link>
            )}
          </motion.div>
        </div>

        <motion.div
          {...enter(0.82)}
          className="mt-12 flex items-end justify-between gap-6 border-t border-white/10 pt-5 md:mt-16"
        >
          <a
            href="#discover"
            className="group inline-flex items-center gap-3 font-mono text-[0.6rem] uppercase tracking-[0.2em] text-muted transition hover:text-paper"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 transition group-hover:border-ember group-hover:text-ember">
              <ArrowDown className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
            </span>
            {t("home.scrollExplore")}
          </a>
          <div className="hidden sm:block">
            <SocialLinks links={socials} variant="icons" />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
