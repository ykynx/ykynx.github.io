import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { PageIntro } from "@/components/public/PageIntro";
import { EmptyState } from "@/components/public/EmptyState";
import { T } from "@/components/i18n/LanguageProvider";
import { getPublicCreative, getPublicSettings } from "@/lib/public-data";
import { safeExternalUrl, safeMediaUrl, truncate } from "@/lib/utils";
import { ogImage } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSettings();
  const description = "Creative experiments and visual studies, shared by their maker.";
  return {
    title: "Creative",
    description,
    alternates: { canonical: "/creative/" },
    openGraph: {
      title: `Creative — ${settings.ownerName}`,
      description,
      images: ogImage(`Creative — ${settings.ownerName}`),
    },
  };
}

export default async function CreativePage() {
  const [settings, works] = await Promise.all([getPublicSettings(), getPublicCreative()]);
  if (!settings.sections.creative) notFound();

  return (
    <>
      <PageIntro
        index="03"
        eyebrow={<T k="creative.eyebrow" />}
        title={
          <>
            <T k="creative.titleLead" /> <em className="italic"><T k="creative.titleEm" /></em>
          </>
        }
        description={<T k="creative.description" />}
      />

      <section className="shell pb-28 md:pb-40" aria-labelledby="creative-list-title">
        <h2 id="creative-list-title" className="sr-only"><T k="creative.aria" /></h2>
        {works.length > 0 ? (
          <div className="grid gap-x-7 gap-y-16 md:grid-cols-2">
            {works.map((work, index) => {
              const image = work.image ? safeMediaUrl(work.image) : null;
              const link = work.link ? safeExternalUrl(work.link) : null;
              const card = (
                <>
                  <div className="project-pattern relative aspect-[4/3] overflow-hidden rounded-[1.4rem] border border-white/10 bg-slate">
                    {image ? (
                      <Image
                        src={image}
                        alt={work.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035]"
                      />
                    ) : (
                      <>
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_35%,rgba(188,235,255,0.12),transparent_34%),radial-gradient(circle_at_25%_70%,rgba(255,92,53,0.14),transparent_38%)]" />
                        <div className="absolute left-1/2 top-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/15" />
                        <div className="absolute left-1/2 top-1/2 h-32 w-72 -translate-x-1/2 -translate-y-1/2 rotate-[-28deg] rounded-full border border-ember/50" />
                        <span className="absolute bottom-6 start-6 font-serif text-[clamp(2rem,4vw,3.4rem)] leading-none text-paper/80">
                          {work.title}
                        </span>
                      </>
                    )}
                    <span className="absolute end-5 top-5 font-mono text-[0.6rem] tracking-[0.2em] text-paper/60">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <div className="mt-5 flex items-start justify-between gap-5">
                    <div>
                      <h2 className="font-serif text-[1.9rem] leading-none tracking-[-0.025em] text-paper transition group-hover:text-ember">
                        {work.title}
                      </h2>
                      {work.description && (
                        <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted">
                          {truncate(work.description, 200)}
                        </p>
                      )}
                    </div>
                    {link && (
                      <span className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 text-paper/70 transition group-hover:rotate-45 group-hover:border-ember group-hover:bg-ember group-hover:text-ink">
                        <ArrowUpRight className="dir-flip h-4 w-4" />
                      </span>
                    )}
                  </div>
                </>
              );

              return (
                <Reveal key={work.id} delay={(index % 2) * 0.06}>
                  {link ? (
                    <a
                      href={link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group block"
                    >
                      {card}
                    </a>
                  ) : (
                    <article className="group">{card}</article>
                  )}
                </Reveal>
              );
            })}
          </div>
        ) : (
          <Reveal>
            <EmptyState
              eyebrow={<T k="creative.emptyEyebrow" />}
              title={<T k="creative.emptyTitle" />}
              description={<T k="creative.emptyBody" />}
            />
          </Reveal>
        )}
      </section>
    </>
  );
}
