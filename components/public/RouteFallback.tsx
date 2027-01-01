"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import {
  fetchPublicPostInBrowser,
  fetchPublicProjectInBrowser,
} from "@/lib/public-client-data";
import type { JournalPost, Project } from "@/lib/types";
import { safeExternalUrl, safeMediaUrl } from "@/lib/utils";
import { LocalDate, useI18n } from "../i18n/LanguageProvider";
import { ProjectCover } from "./ProjectCover";

type State =
  | { kind: "checking" }
  | { kind: "none" }
  | { kind: "project"; project: Project }
  | { kind: "post"; post: JournalPost };

/**
 * GitHub Pages serves 404.html for any path that was not part of the last static
 * build. This client fallback turns /projects/:slug/ and /journal/:slug/ links
 * into live Supabase lookups, so newly published content works before a rebuild.
 */
export function RouteFallback({ children }: { children: React.ReactNode }) {
  const { t } = useI18n();
  const [state, setState] = useState<State>({ kind: "checking" });

  useEffect(() => {
    let cancelled = false;
    const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
    let path = window.location.pathname;
    if (base && path.startsWith(base)) path = path.slice(base.length);
    path = path.replace(/\/+$/, "") || "/";

    const projectMatch = path.match(/^\/projects\/([^/]+)$/);
    const postMatch = path.match(/^\/journal\/([^/]+)$/);

    if (!projectMatch && !postMatch) {
      setState({ kind: "none" });
      return;
    }

    (async () => {
      if (projectMatch) {
        const slug = decodeURIComponent(projectMatch[1]);
        const project = await fetchPublicProjectInBrowser(slug);
        if (cancelled) return;
        setState(project ? { kind: "project", project } : { kind: "none" });
      } else if (postMatch) {
        const slug = decodeURIComponent(postMatch[1]);
        const post = await fetchPublicPostInBrowser(slug);
        if (cancelled) return;
        setState(post ? { kind: "post", post } : { kind: "none" });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  if (state.kind === "checking") {
    return (
      <div className="flex min-h-[70svh] items-center justify-center pt-24">
        <div className="flex items-center gap-3 font-mono text-[0.62rem] uppercase tracking-[0.2em] text-muted">
          <span className="h-2 w-2 animate-pulse rounded-full bg-ember" />
          {t("notFound.locating")}
        </div>
      </div>
    );
  }

  if (state.kind === "project") {
    return <ProjectFallback project={state.project} />;
  }

  if (state.kind === "post") {
    return <PostFallback post={state.post} />;
  }

  return <>{children}</>;
}

function ProjectFallback({ project }: { project: Project }) {
  const { t } = useI18n();
  const links = project.externalLinks.filter((link) => safeExternalUrl(link.url));
  return (
    <article className="pb-24 pt-32 md:pb-36 md:pt-40">
      <div className="shell">
        <Link
          href="/projects"
          className="link-underline font-mono text-[0.64rem] uppercase tracking-[0.2em] text-muted transition hover:text-paper"
        >
          <ArrowLeft className="dir-flip h-3.5 w-3.5" />
          {t("projects.all")}
        </Link>

        <header className="mt-10 grid gap-8 border-b border-white/10 pb-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="eyebrow text-ember">{t("projects.label")}</p>
            <h1 className="display mt-5 text-balance text-[clamp(3.8rem,10vw,9rem)] text-paper">
              {project.name}
              <span className="text-ember">.</span>
            </h1>
          </div>
          {links.length > 0 && (
            <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
              {links.map((link, index) => (
                <a
                  key={`${link.url}-${index}`}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={index === 0 ? "btn btn-primary" : "btn btn-outline"}
                >
                  {link.label || t("projects.openProject")}
                  <ArrowUpRight className="dir-flip h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          )}
        </header>

        <div className="mt-12 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <ProjectCover
              project={project}
              className="aspect-[16/10] rounded-[1.5rem] border border-white/10"
            />
            <p className="eyebrow mt-12">{t("projects.about")}</p>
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
                {t("projects.noDescriptionShort")}
              </p>
            )}
          </div>
          <aside className="lg:col-span-4">
            <dl className="divide-y divide-white/10 border-y border-white/10">
              {project.category && (
                <div className="grid grid-cols-[7rem_1fr] gap-4 py-4">
                  <dt className="font-mono text-[0.6rem] uppercase tracking-[0.18em] text-dim">
                    {t("projects.category")}
                  </dt>
                  <dd className="text-sm text-paper/80">{project.category}</dd>
                </div>
              )}
              {project.status && (
                <div className="grid grid-cols-[7rem_1fr] gap-4 py-4">
                  <dt className="font-mono text-[0.6rem] uppercase tracking-[0.18em] text-dim">
                    {t("projects.status")}
                  </dt>
                  <dd className="text-sm text-paper/80">{project.status}</dd>
                </div>
              )}
            </dl>
            {project.technologies.length > 0 && (
              <div className="mt-8">
                <p className="eyebrow">{t("projects.technologies")}</p>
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
          </aside>
        </div>
      </div>
    </article>
  );
}

function PostFallback({ post }: { post: JournalPost }) {
  const { t } = useI18n();
  const cover = post.coverImage ? safeMediaUrl(post.coverImage) : null;
  return (
    <article className="pb-28 pt-32 md:pb-40 md:pt-40">
      <div className="shell">
        <Link
          href="/journal"
          className="link-underline font-mono text-[0.64rem] uppercase tracking-[0.2em] text-muted transition hover:text-paper"
        >
          <ArrowLeft className="dir-flip h-3.5 w-3.5" />
          {t("journal.all")}
        </Link>
        <header className="mx-auto mt-12 max-w-4xl text-center">
          <time className="font-mono text-[0.64rem] uppercase tracking-[0.2em] text-ember">
            <LocalDate value={post.publishedAt || post.createdAt} />
          </time>
          <h1 className="display mt-6 text-balance text-[clamp(3rem,8vw,6.8rem)] text-paper">
            {post.title}
          </h1>
          {post.excerpt && (
            <p className="mx-auto mt-7 max-w-2xl text-pretty text-[1.05rem] leading-relaxed text-muted">
              {post.excerpt}
            </p>
          )}
        </header>
        {cover && (
          <div className="relative mx-auto mt-14 aspect-[16/8] max-w-5xl overflow-hidden rounded-[1.6rem] border border-white/10 bg-slate">
            <Image src={cover} alt={post.title} fill sizes="100vw" className="object-cover" />
          </div>
        )}
        <div className="prose-universe mx-auto mt-14 max-w-[44rem] md:mt-20">
          {post.body.trim() ? (
            <ReactMarkdown>{post.body}</ReactMarkdown>
          ) : (
            <p className="text-muted">{t("journal.noBody")}</p>
          )}
        </div>
      </div>
    </article>
  );
}
