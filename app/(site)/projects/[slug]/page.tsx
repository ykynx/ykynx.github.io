import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { ProjectCover } from "@/components/public/ProjectCover";
import { T } from "@/components/i18n/LanguageProvider";
import {
  getPublicProjectBySlug,
  getPublicProjects,
  getPublicSettings,
} from "@/lib/public-data";
import { safeExternalUrl, truncate } from "@/lib/utils";
import { ogImage } from "@/lib/seo";
import type { Project } from "@/lib/types";

type PageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export async function generateStaticParams() {
  const projects = await getPublicProjects();
  if (projects.length === 0) return [{ slug: "index" }];
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const [project, settings] = await Promise.all([
    getPublicProjectBySlug(slug),
    getPublicSettings(),
  ]);
  if (!project) {
    if (slug === "index") {
      return {
        title: "Projects",
        description: "Selected projects, presented in the owner's own words.",
        alternates: { canonical: "/projects/" },
        robots: { index: false, follow: true },
      };
    }
    return { title: "Project not found" };
  }
  const description =
    truncate(project.description, 160) ||
    `${project.name}, a project by ${settings.ownerName}.`;
  return {
    title: project.name,
    description,
    alternates: { canonical: `/projects/${project.slug}/` },
    openGraph: {
      type: "article",
      title: `${project.name} — ${settings.ownerName}`,
      description,
      url: `/projects/${project.slug}/`,
      images: ogImage(project.name),
    },
  };
}

export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params;
  const [project, settings, projects] = await Promise.all([
    getPublicProjectBySlug(slug),
    getPublicSettings(),
    getPublicProjects(),
  ]);

  if (!settings.sections.projects) notFound();
  if (!project) {
    if (slug !== "index") notFound();
    return (
      <section className="flex min-h-[70svh] items-center pb-24 pt-36 md:pb-32 md:pt-44">
        <div className="shell">
          <Link
            href="/projects"
            className="link-underline font-mono text-[0.64rem] uppercase tracking-[0.2em] text-muted transition hover:text-paper"
          >
            <ArrowLeft className="dir-flip h-3.5 w-3.5" />
            <T k="projects.all" />
          </Link>
          <p className="eyebrow mt-12"><T k="home.projectArchive" /></p>
          <h1 className="display mt-5 max-w-3xl text-balance text-[clamp(3.2rem,8vw,6.6rem)] text-paper">
            <T k="projects.indexEmptyTitleLead" /> <em className="italic"><T k="projects.indexEmptyTitleEm" /></em>
          </h1>
          <p className="mt-6 max-w-xl text-[1rem] leading-relaxed text-muted">
            <T k="projects.indexEmptyBody" />
          </p>
          <Link href="/projects" className="btn btn-outline mt-9">
            <ArrowLeft className="dir-flip h-3.5 w-3.5" />
            <T k="projects.back" />
          </Link>
        </div>
      </section>
    );
  }

  const projectIndex = projects.findIndex((item) => item.id === project.id);
  const nextProject: Project | undefined =
    projects.length > 1 ? projects[(projectIndex + 1) % projects.length] : undefined;
  const validLinks = project.externalLinks.filter((link) => safeExternalUrl(link.url));
  const coverImage = project.images[0];
  const galleryImages = project.images.slice(1);

  return (
    <article className="pb-24 pt-32 md:pb-36 md:pt-40">
      <div className="shell">
        <Link
          href="/projects"
          className="link-underline font-mono text-[0.64rem] uppercase tracking-[0.2em] text-muted transition hover:text-paper"
        >
          <ArrowLeft className="dir-flip h-3.5 w-3.5" />
          <T k="projects.all" />
        </Link>

        <header className="mt-10 grid gap-10 border-b border-white/10 pb-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[0.62rem] uppercase tracking-[0.2em]">
              <span className="text-ember">
                <T k="projects.label" /> {String(Math.max(projectIndex, 0) + 1).padStart(2, "0")}
              </span>
              {project.featured && <span className="text-paper/70"><T k="projects.featured" /></span>}
              {project.category && <span className="text-paper/60">{project.category}</span>}
              {project.status && <span className="text-paper/60">{project.status}</span>}
            </div>
            <h1 className="display mt-6 text-balance text-[clamp(3.8rem,10vw,9rem)] text-paper">
              {project.name}
              <span className="text-ember">.</span>
            </h1>
          </div>

          {validLinks.length > 0 && (
            <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
              {validLinks.map((link, index) => (
                <a
                  key={`${link.url}-${index}`}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={index === 0 ? "btn btn-primary" : "btn btn-outline"}
                >
                  {link.label || <T k="projects.openProject" />}
                  <ArrowUpRight className="dir-flip h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          )}
        </header>

        <div className="mt-12 grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-8">
            <Reveal>
              {coverImage ? (
                <div className="relative aspect-[16/10] overflow-hidden rounded-[1.5rem] border border-white/10 bg-slate">
                  <Image
                    src={coverImage}
                    alt={project.name}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 66vw"
                    className="object-cover"
                  />
                </div>
              ) : (
                <ProjectCover
                  project={project}
                  index={Math.max(projectIndex, 0)}
                  className="aspect-[16/10] rounded-[1.5rem] border border-white/10"
                />
              )}
            </Reveal>

            <Reveal className="mt-12" delay={0.06}>
              <p className="eyebrow"><T k="projects.about" /></p>
              {project.description ? (
                <div className="prose-universe mt-6">
                  {project.description
                    .split(/\n\s*\n/)
                    .filter(Boolean)
                    .map((paragraph, index) => (
                      <p key={index}>{paragraph}</p>
                    ))}
                </div>
              ) : (
                <p className="mt-6 max-w-xl text-[1rem] leading-relaxed text-muted">
                  <T k="projects.noDescription" />
                </p>
              )}
            </Reveal>

            {galleryImages.length > 0 && (
              <div className="mt-12 grid gap-5 sm:grid-cols-2">
                {galleryImages.map((image, index) => (
                  <Reveal key={`${image}-${index}`} delay={(index % 2) * 0.05}>
                    <div className="relative aspect-[4/3] overflow-hidden rounded-[1.2rem] border border-white/10 bg-slate">
                      <Image
                        src={image}
                        alt={project.name}
                        fill
                        sizes="(max-width: 640px) 100vw, 33vw"
                        className="object-cover"
                      />
                    </div>
                  </Reveal>
                ))}
              </div>
            )}
          </div>

          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <dl className="divide-y divide-white/10 border-y border-white/10">
                {project.category && (
                  <div className="grid grid-cols-[7rem_1fr] gap-4 py-4">
                    <dt className="font-mono text-[0.6rem] uppercase tracking-[0.18em] text-dim">
                      <T k="projects.category" />
                    </dt>
                    <dd className="text-sm text-paper/80">{project.category}</dd>
                  </div>
                )}
                {project.status && (
                  <div className="grid grid-cols-[7rem_1fr] gap-4 py-4">
                    <dt className="font-mono text-[0.6rem] uppercase tracking-[0.18em] text-dim">
                      <T k="projects.status" />
                    </dt>
                    <dd className="text-sm text-paper/80">{project.status}</dd>
                  </div>
                )}
                <div className="grid grid-cols-[7rem_1fr] gap-4 py-4">
                  <dt className="font-mono text-[0.6rem] uppercase tracking-[0.18em] text-dim">
                    <T k="projects.featured" />
                  </dt>
                  <dd className="text-sm text-paper/80">
                    {project.featured ? <T k="projects.yes" /> : <T k="projects.no" />}
                  </dd>
                </div>
              </dl>

              {project.technologies.length > 0 && (
                <div className="mt-8">
                  <p className="eyebrow"><T k="projects.technologies" /></p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {project.technologies.map((technology, index) => (
                      <li
                        key={`${technology}-${index}`}
                        className="rounded-full border border-white/12 px-3 py-1.5 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-paper/70"
                      >
                        {technology}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {validLinks.length > 0 && (
                <div className="mt-8">
                  <p className="eyebrow"><T k="projects.links" /></p>
                  <ul className="mt-4 space-y-2">
                    {validLinks.map((link, index) => (
                      <li key={`${link.url}-${index}`}>
                        <a
                          href={safeExternalUrl(link.url) || "#"}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="link-underline inline-flex text-sm text-paper/80 hover:text-paper"
                        >
                          {link.label || link.url}
                          <ArrowUpRight className="dir-flip h-3.5 w-3.5" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </aside>
        </div>

        {nextProject && (
          <div className="mt-24 border-t border-white/10 pt-10">
            <p className="eyebrow"><T k="projects.next" /></p>
            <Link
              href={`/projects/${nextProject.slug}`}
              className="group mt-5 flex flex-wrap items-end justify-between gap-6"
            >
              <span className="font-serif text-[clamp(2.6rem,6vw,5.4rem)] leading-none tracking-[-0.035em] text-paper transition group-hover:text-ember">
                {nextProject.name}
              </span>
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 transition group-hover:border-ember group-hover:bg-ember group-hover:text-ink">
                <ArrowRight className="dir-flip h-4 w-4" />
              </span>
            </Link>
          </div>
        )}
      </div>
    </article>
  );
}
