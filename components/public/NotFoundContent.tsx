"use client";

import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { BrandMark } from "../BrandMark";
import { useI18n } from "../i18n/LanguageProvider";

export function NotFoundContent() {
  const { t } = useI18n();
  return (
    <section className="relative flex min-h-[80svh] items-center overflow-hidden pb-24 pt-36 md:pb-32 md:pt-44">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_70%_35%,rgba(255,92,53,0.1),transparent_34%),radial-gradient(circle_at_15%_15%,rgba(188,235,255,0.05),transparent_32%)]" />
      <div className="shell grid gap-14 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7">
          <div className="flex items-center gap-4 font-mono text-[0.62rem] uppercase tracking-[0.2em] text-dim">
            <BrandMark className="h-6 w-6 text-paper/70" />
            <span>{t("notFound.signal")}</span>
          </div>
          <p className="display mt-8 text-[clamp(7rem,24vw,17rem)] leading-[0.72] tracking-[-0.06em] text-paper">
            4<span className="italic text-ember">0</span>4
          </p>
          <h1 className="display mt-10 max-w-2xl text-balance text-[clamp(2.6rem,5.5vw,4.8rem)] text-paper">
            {t("notFound.titleLead")} <em className="italic">{t("notFound.titleEm")}</em>
          </h1>
          <p className="mt-5 max-w-lg text-[0.98rem] leading-relaxed text-muted">
            {t("notFound.body")}
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/" className="btn btn-primary">
              <ArrowLeft className="dir-flip h-3.5 w-3.5" />
              {t("notFound.home")}
            </Link>
            <Link href="/projects" className="btn btn-outline">
              <Compass className="h-3.5 w-3.5" />
              {t("notFound.projects")}
            </Link>
          </div>
        </div>

        <div className="relative hidden aspect-square lg:col-span-5 lg:block" aria-hidden="true">
          <div className="absolute inset-[12%] rounded-full border border-white/15" />
          <div className="absolute inset-[24%] rounded-full border border-white/10" />
          <div className="animate-orbit absolute inset-[20%]">
            <div className="absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 rounded-full bg-ember" />
            <div className="absolute inset-0 rounded-full border border-ember/30" />
          </div>
          <div className="animate-orbit-reverse absolute inset-[8%] rotate-[32deg]">
            <div className="absolute inset-x-0 top-1/2 h-px bg-white/20" />
          </div>
          <div className="absolute left-1/2 top-1/2 h-36 w-36 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_35%_30%,#4b515a,#0b0d10_68%)] shadow-[0_30px_70px_rgba(0,0,0,0.6)]" />
        </div>
      </div>
    </section>
  );
}
