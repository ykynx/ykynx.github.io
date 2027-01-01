"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import type { SiteSettings, SectionKey, SocialLink } from "@/lib/types";
import type { MessageKey } from "@/lib/i18n";
import { NAV_SECTIONS } from "@/lib/defaults";
import { Wordmark } from "./Wordmark";
import { SocialLinks } from "./SocialLinks";
import { LanguageSwitcher } from "./i18n/LanguageSwitcher";
import { useI18n } from "./i18n/LanguageProvider";
import { cn } from "@/lib/utils";

export function SiteHeader({
  settings,
  socials,
}: {
  settings: SiteSettings;
  socials: SocialLink[];
}) {
  const pathname = usePathname();
  const reducedMotion = useReducedMotion();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const current = (pathname || "/").replace(/\/+$/, "") || "/";
  const items = NAV_SECTIONS.filter((item) => settings.sections[item.key]);
  const navLabel = (key: SectionKey) => t(`nav.${key}` as MessageKey);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (href: string) =>
    href === "/" ? current === "/" : current === href || current.startsWith(`${href}/`);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-500",
          scrolled || open
            ? "border-b border-white/10 bg-ink/85 backdrop-blur-xl"
            : "border-b border-transparent bg-gradient-to-b from-ink/95 via-ink/55 to-transparent",
        )}
      >
        <div className="shell flex h-[74px] items-center justify-between gap-4 sm:gap-6">
          <Wordmark name={settings.ownerName} className="relative z-10" />

          <nav aria-label={t("nav.primary")} className="hidden items-center gap-8 lg:flex">
            {items.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className={cn(
                  "group relative font-mono text-[0.66rem] uppercase tracking-[0.2em] transition-colors",
                  isActive(item.href) ? "text-paper" : "text-muted hover:text-paper",
                )}
              >
                {navLabel(item.key)}
                <span
                  className={cn(
                    "absolute -bottom-2 start-0 h-px bg-ember transition-all duration-300",
                    isActive(item.href) ? "w-full" : "w-0 group-hover:w-full",
                  )}
                />
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageSwitcher />
            <Link
              href="/contact"
              className="hidden items-center gap-2 rounded-full border border-white/15 px-4 py-2 font-mono text-[0.62rem] uppercase tracking-[0.18em] text-paper transition hover:border-ember hover:bg-ember hover:text-ink md:inline-flex"
            >
              {t("nav.getInTouch")}
              <ArrowUpRight className="dir-flip h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-label={open ? t("nav.closeMenu") : t("nav.openMenu")}
              aria-expanded={open}
              aria-controls="mobile-navigation"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-paper transition hover:border-ember hover:text-ember lg:hidden"
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-navigation"
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.25 }}
            className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-ink pt-[74px] lg:hidden"
          >
            <div className="shell flex flex-1 flex-col justify-between py-10">
              <nav aria-label={t("nav.mobile")} className="flex flex-col">
                <Link
                  href="/"
                  className="flex items-baseline gap-4 border-b border-white/10 py-4"
                >
                  <span className="font-mono text-[0.6rem] text-ember">00</span>
                  <span className="display text-[2.6rem] text-paper">{t("common.home")}</span>
                </Link>
                {items.map((item, index) => (
                  <motion.div
                    key={item.key}
                    initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.04 * index, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Link
                      href={item.href}
                      className="flex items-baseline gap-4 border-b border-white/10 py-4"
                    >
                      <span className="font-mono text-[0.6rem] text-ember">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span
                        className={cn(
                          "display text-[2.6rem]",
                          isActive(item.href) ? "italic text-ember" : "text-paper",
                        )}
                      >
                        {navLabel(item.key)}
                      </span>
                    </Link>
                  </motion.div>
                ))}
              </nav>

              <div className="mt-12 flex flex-col gap-5">
                <p className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-dim">
                  {t("nav.elsewhere")}
                </p>
                <SocialLinks links={socials} variant="pills" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
