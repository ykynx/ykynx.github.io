import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/types";
import { truncate } from "@/lib/utils";
import { ProjectCover } from "./ProjectCover";

export function ProjectCard({
  project,
  index,
  priority = false,
}: {
  project: Project;
  index: number;
  priority?: boolean;
}) {
  return (
    <article className="group relative">
      <Link
        href={`/projects/${project.slug}`}
        className="block focus-visible:outline-none"
        aria-label={`View ${project.name}`}
      >
        <ProjectCover
          project={project}
          index={index}
          priority={priority}
          className="aspect-[4/3] rounded-[1.4rem] border border-white/10"
        />

        <div className="mt-5 flex items-start justify-between gap-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[0.6rem] uppercase tracking-[0.18em] text-dim">
              {project.featured && <span className="text-ember">Featured</span>}
              {project.category && <span>{project.category}</span>}
              {project.status && <span>{project.status}</span>}
              {!project.featured && !project.category && !project.status && (
                <span>Project {String(index + 1).padStart(2, "0")}</span>
              )}
            </div>
            <h3 className="mt-2 font-serif text-[1.8rem] leading-none tracking-[-0.03em] text-paper transition-colors group-hover:text-ember md:text-[2.15rem]">
              {project.name}
            </h3>
            {project.description && (
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted">
                {truncate(project.description, 170)}
              </p>
            )}
          </div>
          <span className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 text-paper/70 transition duration-300 group-hover:rotate-45 group-hover:border-ember group-hover:bg-ember group-hover:text-ink">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </Link>
    </article>
  );
}
