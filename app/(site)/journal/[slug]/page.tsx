import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { ArrowLeft } from "lucide-react";
import { LocalDate, T } from "@/components/i18n/LanguageProvider";
import {
  getPublicPostBySlug,
  getPublicPosts,
  getPublicSettings,
} from "@/lib/public-data";
import { safeMediaUrl, truncate } from "@/lib/utils";
import { ogImage } from "@/lib/seo";

type PageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export async function generateStaticParams() {
  const posts = await getPublicPosts();
  if (posts.length === 0) return [{ slug: "index" }];
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const [post, settings] = await Promise.all([
    getPublicPostBySlug(slug),
    getPublicSettings(),
  ]);
  if (!post) {
    if (slug === "index") {
      return {
        title: "Journal",
        description: "Notes, essays and observations from the making of things.",
        alternates: { canonical: "/journal/" },
        robots: { index: false, follow: true },
      };
    }
    return { title: "Entry not found" };
  }
  const description = post.excerpt || truncate(post.body, 160) || settings.metaDescription;
  return {
    title: post.title,
    description,
    alternates: { canonical: `/journal/${post.slug}/` },
    openGraph: {
      type: "article",
      title: `${post.title} — ${settings.ownerName}`,
      description,
      url: `/journal/${post.slug}/`,
      publishedTime: new Date(post.publishedAt || post.createdAt).toISOString(),
      images: ogImage(post.title),
    },
  };
}

export default async function JournalPostPage({ params }: PageProps) {
  const { slug } = await params;
  const [post, settings] = await Promise.all([
    getPublicPostBySlug(slug),
    getPublicSettings(),
  ]);
  if (!settings.sections.journal) notFound();
  if (!post) {
    if (slug !== "index") notFound();
    return (
      <section className="flex min-h-[70svh] items-center pb-24 pt-36 md:pb-32 md:pt-44">
        <div className="shell">
          <Link
            href="/journal"
            className="link-underline font-mono text-[0.64rem] uppercase tracking-[0.2em] text-muted transition hover:text-paper"
          >
            <ArrowLeft className="dir-flip h-3.5 w-3.5" />
            <T k="journal.all" />
          </Link>
          <p className="eyebrow mt-12"><T k="journal.eyebrow" /></p>
          <h1 className="display mt-5 max-w-3xl text-balance text-[clamp(3.2rem,8vw,6.6rem)] text-paper">
            <T k="journal.indexTitleLead" /> <em className="italic"><T k="journal.indexTitleEm" /></em>
          </h1>
          <p className="mt-6 max-w-xl text-[1rem] leading-relaxed text-muted">
            <T k="journal.indexEmptyBody" />
          </p>
          <Link href="/journal" className="btn btn-outline mt-9">
            <ArrowLeft className="dir-flip h-3.5 w-3.5" />
            <T k="journal.back" />
          </Link>
        </div>
      </section>
    );
  }

  const cover = post.coverImage ? safeMediaUrl(post.coverImage) : null;

  return (
    <article className="pb-28 pt-32 md:pb-40 md:pt-40">
      <div className="shell">
        <Link
          href="/journal"
          className="link-underline font-mono text-[0.64rem] uppercase tracking-[0.2em] text-muted transition hover:text-paper"
        >
          <ArrowLeft className="dir-flip h-3.5 w-3.5" />
          <T k="journal.all" />
        </Link>

        <header className="mx-auto mt-12 max-w-4xl text-center">
          <time
            dateTime={new Date(post.publishedAt || post.createdAt).toISOString()}
            className="font-mono text-[0.64rem] uppercase tracking-[0.2em] text-ember"
          >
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
            <Image
              src={cover}
              alt={post.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 960px"
              className="object-cover"
            />
          </div>
        )}

        <div className="prose-universe mx-auto mt-14 max-w-[44rem] md:mt-20">
          {post.body.trim() ? (
            <ReactMarkdown>{post.body}</ReactMarkdown>
          ) : (
            <p className="text-muted"><T k="journal.noBody" /></p>
          )}
        </div>

        <div className="mx-auto mt-20 flex max-w-[44rem] items-center justify-between border-t border-white/10 pt-8">
          <Link href="/journal" className="btn btn-outline">
            <ArrowLeft className="dir-flip h-3.5 w-3.5" />
            <T k="journal.back" />
          </Link>
          <span className="hidden font-mono text-[0.6rem] uppercase tracking-[0.18em] text-dim sm:block">
            {settings.ownerName}
          </span>
        </div>
      </div>
    </article>
  );
}
