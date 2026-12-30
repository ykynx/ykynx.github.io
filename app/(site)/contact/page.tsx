import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Mail } from "lucide-react";
import { PageIntro } from "@/components/public/PageIntro";
import { ContactForm } from "@/components/public/ContactForm";
import { SocialLinks } from "@/components/SocialLinks";
import { getPublicSettings, getPublicSocials } from "@/lib/public-data";
import { ogImage } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSettings();
  const description = settings.contactBlurb || "Send a message to start a conversation.";
  return {
    title: "Contact",
    description,
    alternates: { canonical: "/contact/" },
    openGraph: {
      title: `Contact — ${settings.ownerName}`,
      description,
      images: ogImage(`Contact — ${settings.ownerName}`),
    },
  };
}

export default async function ContactPage() {
  const [settings, socials] = await Promise.all([getPublicSettings(), getPublicSocials()]);
  if (!settings.sections.contact) notFound();

  return (
    <>
      <PageIntro
        index="05"
        eyebrow="Contact"
        title={
          <>
            Start a <em className="italic">conversation.</em>
          </>
        }
        description={settings.contactBlurb || undefined}
      />

      <section className="shell pb-28 md:pb-40" aria-label="Contact">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <div className="panel p-6 md:p-10">
              <ContactForm />
            </div>
          </div>

          <aside className="lg:col-span-5">
            <div className="border-t border-white/10 pt-8 lg:pl-4">
              <p className="eyebrow">Direct</p>
              <h2 className="display mt-4 text-[clamp(2.4rem,4.5vw,4rem)] text-paper">
                {settings.contactHeading || "Start a conversation."}
              </h2>
              {settings.contactEmail ? (
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="mt-7 inline-flex items-center gap-3 text-sm text-paper/80 transition hover:text-ember"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15">
                    <Mail className="h-4 w-4" />
                  </span>
                  {settings.contactEmail}
                </a>
              ) : (
                <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted">
                  Use the form to send a private note. A direct email address has not been
                  published.
                </p>
              )}

              {socials.length > 0 && (
                <div className="mt-12">
                  <p className="eyebrow">Elsewhere</p>
                  <SocialLinks links={socials} variant="list" className="mt-3" />
                </div>
              )}
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
