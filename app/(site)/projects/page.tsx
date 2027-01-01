import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Reveal } from "@/components/Reveal";
import { PageIntro } from "@/components/public/PageIntro";
import { ProjectCard } from "@/components/public/ProjectCard";
import { EmptyState } from "@/components/public/EmptyState";
import { T } from "@/components/i18n/LanguageProvider";
import { getPublicProjects, getPublicSettings } from "@/lib/public-data";
import { ogImage } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSettings();
  const description = "Selected projects, presented in the owner's own words.";
  return {
    title: "Projects",
    description,
    alternates: { canonical: "/projects/" },
    openGraph: {
      title: `Projects — ${settings.ownerName}`,
      description,
      images: ogImage(`Projects — ${settings.ownerName}`),
    },
  };
}

export default async function ProjectsPage() {
  const [settings, projects] = await Promise.all([getPublicSettings(), getPublicProjects()]);
  if (!settings.sections.projects) notFound();

  return (
    <>
      <PageIntro
        index="02"
        eyebrow={<T k="projects.eyebrow" />}
        title={
          <>
            <T k="projects.titleLead" /> <em className="italic"><T k="projects.titleEm" /></em>
          </>
        }
        description={<T k="projects.description" />}
      />

      <section className="shell pb-28 md:pb-40" aria-labelledby="projects-list-title">
        <h2 id="projects-list-title" className="sr-only"><T k="projects.aria" /></h2>
        {projects.length > 0 ? (
          <>
            <div className="mb-10 flex items-center justify-between border-y border-white/10 py-4 font-mono text-[0.62rem] uppercase tracking-[0.18em] text-dim">
              <span>
                <T
                  k="count.projects"
                  vars={{ n: String(projects.length).padStart(2, "0"), count: projects.length }}
                />
              </span>
              <span><T k="projects.orderedBy" /></span>
            </div>
            <div className="grid gap-x-8 gap-y-16 md:grid-cols-2">
              {projects.map((project, index) => (
                <Reveal key={project.id} delay={(index % 2) * 0.06}>
                  <ProjectCard project={project} index={index} priority={index === 0} />
                </Reveal>
              ))}
            </div>
          </>
        ) : (
          <Reveal>
            <EmptyState
              eyebrow={<T k="projects.emptyEyebrow" />}
              title={<T k="projects.emptyTitle" />}
              description={<T k="projects.emptyBody" />}
            />
          </Reveal>
        )}
      </section>
    </>
  );
}
