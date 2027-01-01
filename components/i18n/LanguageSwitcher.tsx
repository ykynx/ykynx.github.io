"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";
import { LOCALES, LOCALE_META, type Locale } from "@/lib/i18n";
import { useI18n } from "./LanguageProvider";
import { cn } from "@/lib/utils";

export function LanguageSwitcher({ className }: { className?: string }) {
  const { locale, setLocale, t } = useI18n();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const choose = (next: Locale) => {
    setLocale(next);
    setOpen(false);
  };

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={t("nav.language")}
        aria-haspopup="listbox"
        aria-expanded={open}
        title={t("nav.languageLabel")}
        className="flex h-10 items-center gap-1.5 rounded-full border border-white/15 px-3 text-paper transition hover:border-ember hover:text-ember"
      >
        <Globe className="h-3.5 w-3.5" />
        <span className="font-mono text-[0.6rem] uppercase tracking-[0.14em]">
          {locale}
        </span>
        <ChevronDown
          className={cn("h-3 w-3 transition-transform duration-200", open && "rotate-180")}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={t("nav.languageLabel")}
          className="no-scrollbar absolute end-0 top-[calc(100%+0.6rem)] z-[80] max-h-[70vh] w-[11.5rem] overflow-y-auto rounded-2xl border border-white/10 bg-[#0a0d11]/95 p-1.5 shadow-[0_24px_80px_rgba(0,0,0,0.65)] backdrop-blur-xl"
        >
          {LOCALES.map((code) => {
            const meta = LOCALE_META[code];
            const active = code === locale;
            return (
              <li key={code} role="option" aria-selected={active}>
                <button
                  type="button"
                  onClick={() => choose(code)}
                  lang={meta.htmlLang}
                  dir={meta.dir}
                  className={cn(
                    "flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-start text-[0.82rem] transition",
                    active
                      ? "bg-white/[0.07] text-paper"
                      : "text-muted hover:bg-white/[0.04] hover:text-paper",
                  )}
                >
                  <span>{meta.native}</span>
                  {active && <Check className="h-3.5 w-3.5 shrink-0 text-ember" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
