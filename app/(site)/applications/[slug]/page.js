import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, Download } from "lucide-react";
import { getApplications, getApplicationBySlug } from "@/lib/data";
import { pageMeta, breadcrumbLd } from "@/lib/seo";
import { SITE } from "@/lib/content";
import JsonLd from "../../../components/JsonLd";
import PageHero from "../../../components/PageHero";
import AppCard from "../../../components/AppCard";
import CtaBand from "../../../components/CtaBand";

export const revalidate = 300;

export async function generateStaticParams() {
  const all = await getApplications();
  return all.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const a = await getApplicationBySlug(slug);
  if (!a) return { title: "Application not found", robots: { index: false, follow: false } };
  return pageMeta({
    title: `${a.name} — ${a.platform || "App"}`,
    description: (a.tagline || a.description || `${a.name}, an application built by Dharma Web Services.`).slice(0, 158),
    path: `/applications/${a.slug}`,
  });
}

export default async function ApplicationPage({ params }) {
  const { slug } = await params;
  const [a, all] = await Promise.all([getApplicationBySlug(slug), getApplications()]);
  if (!a) notFound();

  const more = all.filter((x) => x.slug !== a.slug).slice(0, 3);
  const paragraphs = a.description ? a.description.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean) : [];
  const landscape = a.platform === "Web" || a.platform === "Desktop";
  const isMobile = /android|ios/i.test(a.platform);
  const appLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: a.name,
    description: a.tagline || a.description.slice(0, 300) || undefined,
    url: `${SITE.url}/applications/${a.slug}`,
    image: a.icon || undefined,
    applicationCategory: a.platform === "Web" ? "WebApplication" : isMobile ? "MobileApplication" : "DesktopApplication",
    operatingSystem: /android/i.test(a.platform) && /ios/i.test(a.platform) ? "Android, iOS" : /android/i.test(a.platform) ? "Android" : /ios/i.test(a.platform) ? "iOS" : "Any",
    downloadUrl: a.playUrl || a.iosUrl || a.apkUrl || undefined,
    screenshot: a.screenshots.length ? a.screenshots.slice(0, 5) : undefined,
    author: { "@type": "Organization", name: SITE.name, url: SITE.url },
  };
  const hasLinks = a.apkUrl || a.playUrl || a.iosUrl || a.webUrl;
  // Files hosted on Supabase Storage honour ?download=<name>; other hosts just ignore it.
  const apkHref = a.apkUrl
    ? (/supabase\.co\/storage\//.test(a.apkUrl) && !a.apkUrl.includes("?")
        ? `${a.apkUrl}?download=${encodeURIComponent(a.slug)}.apk`
        : a.apkUrl)
    : "";

  return (
    <>
      <JsonLd data={appLd} />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Applications", path: "/applications" }, { name: a.name, path: `/applications/${a.slug}` }])} />
      <PageHero
        eyebrow={a.platform || "Application"}
        title={a.name}
        intro={a.tagline}
        crumbs={[{ label: "Applications", href: "/applications" }, { label: a.name }]}
      >
        {hasLinks && (
          <div>
          <div className="flex flex-wrap gap-3">
            {a.apkUrl && (
              <a href={apkHref} rel="noopener" className="btn btn-primary btn-lg">
                Download APK <Download size={17} aria-hidden="true" />
              </a>
            )}
            {a.playUrl && (
              <a href={a.playUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-lg">
                Get it on Google Play <ArrowUpRight size={17} aria-hidden="true" />
              </a>
            )}
            {a.iosUrl && (
              <a href={a.iosUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-lg">
                Download on the App Store <ArrowUpRight size={17} aria-hidden="true" />
              </a>
            )}
            {a.webUrl && (
              <a href={a.webUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-lg">
                {landscape ? "Open the app" : "Visit website"} <ArrowUpRight size={17} aria-hidden="true" />
              </a>
            )}
          </div>
          {a.apkUrl && (
            <p className="mt-4 max-w-xl text-sm text-mute">
              Android install file. After downloading, open it and allow installs from this source if your phone asks.
            </p>
          )}
          </div>
        )}
      </PageHero>

      <section className="section" aria-label="About the application">
        <div className="container-x">
          {a.screenshots.length > 0 && (
            <div className="-mx-5 mb-14 overflow-x-auto px-5 pb-4 sm:mx-0 sm:px-0">
              <ul className="flex snap-x gap-4">
                {a.screenshots.map((src, i) => (
                  <li key={src} className={`shrink-0 snap-start ${landscape ? "w-[min(86vw,520px)]" : "w-[220px] sm:w-[250px]"}`}>
                    <div className={`card relative overflow-hidden bg-sand ${landscape ? "aspect-[16/10]" : "aspect-[9/19]"}`}>
                      <Image
                        src={src}
                        alt={`${a.name} screenshot ${i + 1}`}
                        fill
                        sizes={landscape ? "(min-width:640px) 520px, 86vw" : "(min-width:640px) 250px, 220px"}
                        quality={80}
                        className="object-contain"
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid gap-12 lg:grid-cols-12">
            <div className="prose-dws blog lg:col-span-8">
              <h2 className="!mt-0">About {a.name}</h2>
              {paragraphs.length > 0
                ? paragraphs.map((p) => <p key={p.slice(0, 40)}>{p}</p>)
                : a.tagline && <p>{a.tagline}</p>}
            </div>
            <aside className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
              <div className="card p-7 text-sm">
                {a.icon && (
                  <div className="relative mb-6 h-16 w-16 overflow-hidden rounded-[16px] border border-line bg-sand">
                    <Image src={a.icon} alt="" fill sizes="64px" className="object-cover" />
                  </div>
                )}
                <dl className="space-y-5">
                  {a.platform && (<div><dt className="font-semibold text-ink">Platform</dt><dd className="mt-1 text-ink-2">{a.platform}</dd></div>)}
                  <div><dt className="font-semibold text-ink">Status</dt><dd className="mt-1 text-ink-2">{a.status}</dd></div>
                  {a.tags.length > 0 && (
                    <div>
                      <dt className="font-semibold text-ink">Built with</dt>
                      <dd className="mt-2"><ul className="flex flex-wrap gap-1.5">{a.tags.map((t) => <li key={t} className="chip">{t}</li>)}</ul></dd>
                    </div>
                  )}
                </dl>
                <Link href="/contact" className="btn btn-primary mt-7 w-full">Build an app with us <ArrowRight size={16} className="arrow" aria-hidden="true" /></Link>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {more.length > 0 && (
        <section className="section-tight border-t border-line" aria-label="More applications">
          <div className="container-x">
            <h2 className="eyebrow">More applications</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {more.map((x) => <AppCard key={x.id} a={x} />)}
            </div>
          </div>
        </section>
      )}
      <CtaBand
        title={<>Have an app <em>in mind?</em></>}
        text="Tell us what you want to build. We'll reply with a clear plan, timeline and price — no obligation."
      />
    </>
  );
}
