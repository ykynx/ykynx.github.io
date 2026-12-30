import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Reveal } from "@/components/Reveal";
import { PageIntro } from "@/components/public/PageIntro";
import { SectionHeading } from "@/components/public/SectionHeading";
import { getPublicGoals, getPublicSettings } from "@/lib/public-data";
import type { Goal } from "@/lib/types";
import { truncate } from "@/lib/utils";
import { ogImage } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSettings();
  const description =
    truncate(settings.aboutIntro || settings.bio, 160) || settings.metaDescription;
  return {
    title: "About",
    description,
    alternates: { canonical: "/about/" },
    openGraph: {
      title: `About — ${settings.ownerName}`,
      description,
      images: ogImage(`About — ${settings.ownerName}`),
    },
  };
}

export default async function AboutPage() {
  const [settings, goals] = await Promise.all([getPublicSettings(), getPublicGoals()]);
  if (!settings.sections.about) notFound();

  const hasPortrait =
    Boolean(settings.aboutIntro || settings.bio || settings.philosophy) ||
    settings.interests.length > 0 ||
    settings.skills.length > 0 ||
    settings.milestones.length > 0;

  const groupedGoals = new Map<string, Goal[]>();
  for (const goal of goals) {
    const category = goal.category.trim() || "Goals";
    const bucket = groupedGoals.get(category) ?? [];
    bucket.push(goal);
    groupedGoals.set(category, bucket);
  }

  return (
    <>
      <PageIntro
        index="01"
        eyebrow="About"
        title={
          <>
            The person behind <em className="italic">the work.</em>
          </>
        }
      >
        <div className="mt-10 max-w-3xl border-l border-ember/70 pl-5 md:pl-7">
          {settings.aboutIntro ? (
            <p className="font-serif text-[clamp(1.6rem,3.2vw,2.5rem)] leading-[1.18] tracking-[-0.02em] text-paper/90">
              {settings.aboutIntro}
            </p>
          ) : (
            <p className="text-sm leading-relaxed text-muted">
              An introduction is being written here, in the owner&apos;s own words.
            </p>
          )}
        </div>
      </PageIntro>

      {!hasPortrait && goals.length === 0 ? (
        <section className="shell pb-28 md:pb-40">
          <Reveal>
            <div className="panel relative overflow-hidden p-9 md:p-14">
              <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border border-white/10" />
              <p className="eyebrow">Unwritten</p>
              <h2 className="display mt-4 max-w-2xl text-balance text-[clamp(2.3rem,5vw,4rem)] text-paper">
                This portrait will be written by its owner.
              </h2>
              <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted">
                Biography, interests, skills, philosophy and milestones appear here once they
                are added. Nothing is assumed or invented in the meantime.
              </p>
            </div>
          </Reveal>
        </section>
      ) : (
        <>
          {(settings.bio || settings.philosophy) && (
            <section className="shell pb-24 md:pb-32" aria-labelledby="biography-title">
              <div className="grid gap-12 border-t border-white/10 pt-12 lg:grid-cols-12 lg:gap-16">
                <Reveal className="lg:col-span-4">
                  <p className="eyebrow">Biography</p>
                  <h2
                    id="biography-title"
                    className="display mt-4 text-[clamp(2.5rem,4.5vw,4.2rem)] text-paper"
                  >
                    In their <em className="italic">own words.</em>
                  </h2>
                </Reveal>
                <Reveal className="lg:col-span-8" delay={0.08}>
                  {settings.bio && (
                    <div className="space-y-5 text-pretty text-[1.04rem] leading-[1.9] text-paper/72">
                      {settings.bio
                        .split(/\n\s*\n/)
                        .filter(Boolean)
                        .map((paragraph, index) => (
                          <p key={index}>{paragraph}</p>
                        ))}
                    </div>
                  )}
                  {settings.philosophy && (
                    <figure className="mt-12 border-l border-ember pl-6 md:pl-8">
                      <p className="eyebrow">Philosophy</p>
                      <blockquote className="mt-4 font-serif text-[clamp(1.7rem,3.3vw,2.8rem)] leading-[1.15] tracking-[-0.02em] text-paper">
                        “{settings.philosophy}”
                      </blockquote>
                    </figure>
                  )}
                </Reveal>
              </div>
            </section>
          )}

          {(settings.interests.length > 0 || settings.skills.length > 0) && (
            <section className="border-y border-white/10 bg-carbon/50 py-24 md:py-32">
              <div className="shell grid gap-14 lg:grid-cols-2 lg:gap-20">
                {settings.interests.length > 0 && (
                  <Reveal>
                    <SectionHeading eyebrow="Interests" title={<>Curiosities.</>} />
                    <ul className="mt-9 flex flex-wrap gap-2.5">
                      {settings.interests.map((interest, index) => (
                        <li
                          key={`${interest}-${index}`}
                          className="rounded-full border border-white/12 bg-white/[0.025] px-4 py-2 text-sm text-paper/80 transition hover:border-ember/60 hover:text-paper"
                        >
                          {interest}
                        </li>
                      ))}
                    </ul>
                  </Reveal>
                )}

                {settings.skills.length > 0 && (
                  <Reveal delay={0.08}>
                    <SectionHeading eyebrow="Skills" title={<>The toolkit.</>} />
                    <ol className="mt-9 divide-y divide-white/10 border-y border-white/10">
                      {settings.skills.map((skill, index) => (
                        <li
                          key={`${skill}-${index}`}
                          className="flex items-baseline gap-5 py-4"
                        >
                          <span className="font-mono text-[0.6rem] tracking-[0.18em] text-ember">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <span className="font-serif text-[1.55rem] leading-none text-paper/90">
                            {skill}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </Reveal>
                )}
              </div>
            </section>
          )}

          {settings.milestones.length > 0 && (
            <section className="shell py-24 md:py-32" aria-labelledby="milestones-title">
              <Reveal>
                <SectionHeading
                  eyebrow="Milestones"
                  title={
                    <span id="milestones-title">
                      Moments that <em className="italic">marked the way.</em>
                    </span>
                  }
                />
              </Reveal>
              <div className="mt-14 border-l border-white/12 pl-6 md:pl-10">
                {settings.milestones.map((milestone, index) => (
                  <Reveal key={milestone.id} delay={index * 0.04}>
                    <div className="relative grid gap-3 border-b border-white/10 py-8 last:border-b-0 md:grid-cols-12">
                      <span className="absolute -left-[1.72rem] top-[2.55rem] h-2 w-2 rounded-full bg-ember md:-left-[2.72rem]" />
                      <div className="font-mono text-[0.68rem] uppercase tracking-[0.18em] text-ember md:col-span-2">
                        {milestone.year || "—"}
                      </div>
                      <div className="md:col-span-10">
                        <h3 className="font-serif text-[1.9rem] leading-tight tracking-[-0.02em] text-paper">
                          {milestone.title}
                        </h3>
                        {milestone.description && (
                          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
                            {milestone.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </section>
          )}

          {goals.length > 0 && (
            <section
              className="border-t border-white/10 bg-carbon/40 py-24 md:py-32"
              aria-labelledby="goals-title"
            >
              <div className="shell">
                <Reveal>
                  <SectionHeading
                    eyebrow="Goals"
                    title={
                      <span id="goals-title">
                        Looking <em className="italic">forward.</em>
                      </span>
                    }
                    description="Written and published by the owner, in their own words."
                  />
                </Reveal>

                <div className="mt-14 grid gap-10 lg:grid-cols-2">
                  {Array.from(groupedGoals.entries()).map(([category, items], groupIndex) => (
                    <Reveal key={category} delay={groupIndex * 0.05}>
                      <div className="panel h-full p-7 md:p-9">
                        <div className="flex items-center justify-between gap-4">
                          <p className="eyebrow">{category}</p>
                          <span className="font-mono text-[0.6rem] text-dim">
                            {String(items.length).padStart(2, "0")}
                          </span>
                        </div>
                        <ol className="mt-6 divide-y divide-white/10">
                          {items.map((goal, index) => (
                            <li key={goal.id} className="py-5 first:pt-0 last:pb-0">
                              <div className="flex items-baseline gap-4">
                                <span className="font-mono text-[0.6rem] tracking-[0.16em] text-ember">
                                  {String(index + 1).padStart(2, "0")}
                                </span>
                                <div>
                                  <h3 className="font-serif text-[1.6rem] leading-tight tracking-[-0.02em] text-paper">
                                    {goal.title}
                                  </h3>
                                  {goal.description && (
                                    <p className="mt-2 text-sm leading-relaxed text-muted">
                                      {goal.description}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </li>
                          ))}
                        </ol>
                      </div>
                    </Reveal>
                  ))}
                </div>
              </div>
            </section>
          )}
        </>
      )}
    </>
  );
}
