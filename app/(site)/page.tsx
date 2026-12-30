import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Hero } from "@/components/hero/Hero";
import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/public/SectionHeading";
import { ProjectCard } from "@/components/public/ProjectCard";
import {
  getPublicCreative,
  getPublicPosts,
  getPublicProjects,
  getPublicSettings,
  getPublicSocials,
} from "@/lib/public-data";
import { formatDate, truncate } from "@/lib/utils";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const [settings, socials, projects, posts, creative] = await Promise.all([
    getPublicSettings(),
    getPublicSocials(),
    getPublicProjects(),
    getPublicPosts(),
    getPublicCreative(),
  ]);

  const featured = projects.filter((project) => project.featured);
  const showcase = (featured.length > 0 ? featured : projects).slice(0, 3);
  const indexItems = [
    settings.sections.about && {
      href: "/about",
      label: "About",
      meta: "Portrait",
    },
    settings.sections.projects && {
      href: "/projects",
      label: "Projects",
      meta: `${projects.length} ${projects.length === 1 ? "project" : "projects"}`,
    },
    settings.sections.creative && {
      href: "/creative",
      label: "Creative",
      meta: creative.length > 0 ? `${creative.length} works` : "Studio",
    },
    settings.sections.journal && {
      href: "/journal",
      label: "Journal",
      meta: posts.length > 0 ? `${posts.length} entries` : "Notes",
    },
    settings.sections.contact && {
      href: "/contact",
      label: "Contact",
      meta: "Open channel",
    },
  ].filter(Boolean) as { href: string; label: string; meta: string }[];

  return (
    <>
      <Hero settings={settings} socials={socials} />

      <div id="discover" className="relative">
        {settings.sections.projects && (
          <section className="shell py-24 md:py-36" aria-labelledby="selected-work-title">
            <Reveal>
              <SectionHeading
                eyebrow="01 — Selected work"
                title={
                  <span id="selected-work-title">
                    Work, <em className="italic">considered.</em>
                  </span>
                }
                action={
                  projects.length > 1
                    ? { label: "View all projects", href: "/projects" }
                    : undefined
                }
              />
            </Reveal>

            {showcase.length > 0 ? (
              <div className="mt-14 grid gap-12 lg:grid-cols-12 lg:gap-10">
                <Reveal className="lg:col-span-8" delay={0.05}>
                  <ProjectCard project={showcase[0]} index={0} priority />
                </Reveal>

                <Reveal className="lg:col-span-4" delay={0.12}>
                  <aside className="flex h-full flex-col justify-between border-t border-white/10 pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                    <div>
                      <p className="eyebrow">Project index</p>
                      <ol className="mt-6 space-y-0">
                        {projects.map((project, index) => (
                          <li key={project.id} className="border-b border-white/10">
                            <Link
                              href={`/projects/${project.slug}`}
                              className="group flex items-baseline justify-between gap-4 py-4"
                            >
                              <span className="flex items-baseline gap-4">
                                <span className="font-mono text-[0.6rem] text-ember">
                                  {String(index + 1).padStart(2, "0")}
                                </span>
                                <span className="font-serif text-[1.45rem] leading-none text-paper/85 transition group-hover:text-paper">
                                  {project.name}
                                </span>
                              </span>
                              <ArrowUpRight className="h-3.5 w-3.5 text-dim transition group-hover:text-ember" />
                            </Link>
                          </li>
                        ))}
                      </ol>
                    </div>
                    <p className="mt-8 max-w-xs text-sm leading-relaxed text-muted">
                      Each project is presented in its owner&apos;s own words, with only the
                      details they choose to publish.
                    </p>
                  </aside>
                </Reveal>
              </div>
            ) : (
              <Reveal className="mt-14">
                <div className="panel p-10 md:p-14">
                  <p className="eyebrow">Project archive</p>
                  <p className="display mt-4 max-w-xl text-[clamp(2rem,4vw,3.2rem)] text-paper">
                    The first project is being prepared.
                  </p>
                </div>
              </Reveal>
            )}

            {showcase.length > 1 && (
              <div className="mt-16 grid gap-x-8 gap-y-14 md:grid-cols-2">
                {showcase.slice(1).map((project, index) => (
                  <Reveal key={project.id} delay={0.05 * index}>
                    <ProjectCard project={project} index={index + 1} />
                  </Reveal>
                ))}
              </div>
            )}
          </section>
        )}

        {indexItems.length > 0 && (
          <section className="border-y border-white/10 bg-carbon/60" aria-label="Site index">
            <div className="shell grid gap-px py-2 sm:grid-cols-2 lg:grid-cols-5">
              {indexItems.map((item, index) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex flex-col justify-between gap-8 border-white/10 px-1 py-7 transition hover:bg-white/[0.025] sm:px-5 lg:border-l lg:first:border-l-0 lg:first:pl-0"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[0.58rem] tracking-[0.2em] text-ember">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-dim transition group-hover:text-ember" />
                  </div>
                  <div>
                    <p className="font-serif text-[1.7rem] leading-none tracking-[-0.02em] text-paper/90">
                      {item.label}
                    </p>
                    <p className="mt-2 font-mono text-[0.58rem] uppercase tracking-[0.18em] text-dim">
                      {item.meta}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {settings.sections.journal && posts.length > 0 && (
          <section className="shell py-24 md:py-36" aria-labelledby="latest-journal-title">
            <Reveal>
              <SectionHeading
                eyebrow="02 — Journal"
                title={
                  <span id="latest-journal-title">
                    Recent <em className="italic">notes.</em>
                  </span>
                }
                action={{ label: "Read the journal", href: "/journal" }}
              />
            </Reveal>
            <div className="mt-14 divide-y divide-white/10 border-y border-white/10">
              {posts.slice(0, 3).map((post, index) => (
                <Reveal key={post.id} delay={index * 0.05}>
                  <article className="group grid gap-4 py-7 md:grid-cols-12 md:items-baseline md:gap-8">
                    <div className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-dim md:col-span-2">
                      {formatDate(post.publishedAt || post.createdAt)}
                    </div>
                    <div className="md:col-span-8">
                      <Link href={`/journal/${post.slug}`} className="block">
                        <h3 className="font-serif text-[clamp(1.9rem,3.6vw,3rem)] leading-[1.02] tracking-[-0.03em] text-paper transition group-hover:text-ember">
                          {post.title}
                        </h3>
                        {post.excerpt && (
                          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
                            {truncate(post.excerpt, 180)}
                          </p>
                        )}
                      </Link>
                    </div>
                    <div className="md:col-span-2 md:text-right">
                      <Link
                        href={`/journal/${post.slug}`}
                        aria-label={`Read ${post.title}`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-paper/70 transition group-hover:border-ember group-hover:bg-ember group-hover:text-ink"
                      >
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </section>
        )}

        {settings.sections.about && (settings.aboutIntro || settings.bio) && (
          <section className="border-y border-white/10 bg-carbon/40 py-24 md:py-32">
            <div className="shell grid gap-10 md:grid-cols-12">
              <Reveal className="md:col-span-4">
                <p className="eyebrow">03 — About</p>
                <Link
                  href="/about"
                  className="link-underline mt-6 inline-flex text-sm text-paper"
                >
                  Read the full portrait
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Reveal>
              <Reveal className="md:col-span-8" delay={0.08}>
                <blockquote className="font-serif text-[clamp(1.9rem,4vw,3.6rem)] leading-[1.08] tracking-[-0.03em] text-paper/90">
                  “{truncate(settings.aboutIntro || settings.bio, 280)}”
                </blockquote>
              </Reveal>
            </div>
          </section>
        )}

        {settings.sections.contact && (
          <section className="shell py-24 md:py-36">
            <Reveal>
              <div className="relative overflow-hidden rounded-[1.8rem] border border-white/10 bg-[radial-gradient(circle_at_84%_20%,rgba(255,92,53,0.18),transparent_30%),linear-gradient(135deg,#0d1014,#07090b)] px-7 py-14 md:px-14 md:py-20">
                <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full border border-white/10" />
                <div className="pointer-events-none absolute -right-6 -top-16 h-52 w-52 rounded-full border border-ember/30" />
                <p className="eyebrow">Open channel</p>
                <h2 className="display mt-5 max-w-3xl text-balance text-[clamp(3rem,7vw,6rem)] text-paper">
                  {settings.contactHeading || "Start a conversation."}
                </h2>
                {settings.contactBlurb && (
                  <p className="mt-5 max-w-xl text-[1rem] leading-relaxed text-muted">
                    {settings.contactBlurb}
                  </p>
                )}
                <Link href="/contact" className="btn btn-primary mt-9">
                  Write a message
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Reveal>
          </section>
        )}
      </div>
    </>
  );
}
