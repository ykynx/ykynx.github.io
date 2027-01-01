import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { PageIntro } from "@/components/public/PageIntro";
import { EmptyState } from "@/components/public/EmptyState";
import { LocalDate, T } from "@/components/i18n/LanguageProvider";
import { getPublicPosts, getPublicSettings } from "@/lib/public-data";
import { truncate } from "@/lib/utils";
import { ogImage } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSettings();
  const description = "Notes, essays and observations from the making of things.";
  return {
    title: "Journal",
    description,
    alternates: { canonical: "/journal/" },
    openGraph: {
      title: `Journal — ${settings.ownerName}`,
      description,
      images: ogImage(`Journal — ${settings.ownerName}`),
    },
  };
}

export default async function JournalPage() {
  const [settings, posts] = await Promise.all([getPublicSettings(), getPublicPosts()]);
  if (!settings.sections.journal) notFound();

  return (
    <>
      <PageIntro
        index="04"
        eyebrow={<T k="journal.eyebrow" />}
        title={
          <>
            <T k="journal.titleLead" /> <em className="italic"><T k="journal.titleEm" /></em>
          </>
        }
        description={<T k="journal.description" />}
      />

      <section className="shell pb-28 md:pb-40" aria-labelledby="journal-list-title">
        <h2 id="journal-list-title" className="sr-only"><T k="journal.aria" /></h2>
        {posts.length > 0 ? (
          <div className="border-t border-white/10">
            {posts.map((post, index) => (
              <Reveal key={post.id} delay={index * 0.04}>
                <article className="group grid gap-4 border-b border-white/10 py-8 md:grid-cols-12 md:items-baseline md:gap-8 md:py-10">
                  <div className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-dim md:col-span-2">
                    <LocalDate value={post.publishedAt || post.createdAt} />
                    <span className="mt-2 block text-ember">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <div className="md:col-span-9">
                    <Link href={`/journal/${post.slug}`} className="block">
                      <h2 className="text-balance font-serif text-[clamp(2rem,4.2vw,3.6rem)] leading-[1.02] tracking-[-0.03em] text-paper transition group-hover:text-ember">
                        {post.title}
                      </h2>
                      {post.excerpt && (
                        <p className="mt-4 max-w-2xl text-[0.95rem] leading-relaxed text-muted">
                          {truncate(post.excerpt, 220)}
                        </p>
                      )}
                    </Link>
                  </div>
                  <div className="md:col-span-1 md:text-end">
                    <Link
                      href={`/journal/${post.slug}`}
                      aria-label={post.title}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-paper/70 transition group-hover:border-ember group-hover:bg-ember group-hover:text-ink"
                    >
                      <ArrowRight className="dir-flip h-4 w-4" />
                    </Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        ) : (
          <Reveal>
            <EmptyState
              eyebrow={<T k="journal.emptyEyebrow" />}
              title={<T k="journal.emptyTitle" />}
              description={<T k="journal.emptyBody" />}
            />
          </Reveal>
        )}
      </section>
    </>
  );
}
