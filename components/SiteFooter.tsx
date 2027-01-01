"use client";

import Link from "next/link";
import type { SiteSettings, SectionKey, SocialLink } from "@/lib/types";
import type { MessageKey } from "@/lib/i18n";
import { NAV_SECTIONS } from "@/lib/defaults";
import { Wordmark } from "./Wordmark";
import { SocialLinks } from "./SocialLinks";
import { useI18n } from "./i18n/LanguageProvider";

export function SiteFooter({
  settings,
  socials,
}: {
  settings: SiteSettings;
  socials: SocialLink[];
}) {
  const { t } = useI18n();
  const items = NAV_SECTIONS.filter((item) => settings.sections[item.key]);
  const year = new Date().getFullYear();
  const words = settings.ownerName.trim().split(/\s+/).filter(Boolean);
  const first = words.length > 1 ? words.slice(0, -1).join(" ") : settings.ownerName;
  const last = words.length > 1 ? words[words.length - 1] : "";
  const navLabel = (key: SectionKey) => t(`nav.${key}` as MessageKey);
  const contactLabel =
    settings.contactLabel && settings.contactLabel.trim() !== "Contact"
      ? settings.contactLabel
      : t("nav.contact");

  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-ink">
      <div className="shell pt-16 md:pt-24">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_0.7fr_0.7fr]">
          <div className="max-w-md">
            <Wordmark name={settings.ownerName} />
            <p className="mt-5 text-[0.95rem] leading-relaxed text-muted">
              {settings.footerNote || settings.metaDescription}
            </p>
            {settings.sections.contact && (
              <Link href="/contact" className="btn btn-outline mt-7">
                {contactLabel}
                <span aria-hidden="true">↗</span>
              </Link>
            )}
          </div>

          <div>
            <p className="font-mono text-[0.62rem] uppercase tracking-[0.22em] text-dim">
              {t("nav.navigate")}
            </p>
            <ul className="mt-5 space-y-3">
              <li>
                <Link href="/" className="text-sm text-paper/75 transition hover:text-ember">
                  {t("common.home")}
                </Link>
              </li>
              {items.map((item) => (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    className="text-sm text-paper/75 transition hover:text-ember"
                  >
                    {navLabel(item.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-mono text-[0.62rem] uppercase tracking-[0.22em] text-dim">
              {t("nav.elsewhere")}
            </p>
            <SocialLinks links={socials} variant="list" className="mt-3" />
          </div>
        </div>

        <div className="mt-16 border-t border-white/10 py-6">
          <p
            aria-hidden="true"
            className="display select-none whitespace-nowrap text-[clamp(3.4rem,13.2vw,12.5rem)] leading-[0.78] tracking-[-0.045em] text-paper/[0.055]"
          >
            {first}
            {last ? (
              <>
                {" "}
                <em className="italic">{last}</em>
              </>
            ) : null}
          </p>
        </div>

        <div className="flex flex-col gap-3 border-t border-white/10 py-6 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-dim sm:flex-row sm:items-center sm:justify-between">
          <p>{t("footer.rights", { year, name: settings.ownerName })}</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span>{t("footer.independent")}</span>
            <Link href="/admin/login" className="transition hover:text-paper">
              {t("footer.ownerAccess")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
