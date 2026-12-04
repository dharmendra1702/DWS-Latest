import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, Download } from "lucide-react";
import { getApplications, getApplicationBySlug } from "@/lib/data";
import { pageMeta, breadcrumbLd } from "@/lib/seo";
import { SITE } from "@/lib/content";
import JsonLd from "../../../components/JsonLd";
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

  // Files hosted on Supabase Storage honour ?download=<name>; other hosts just ignore it.
  const apkHref = a.apkUrl
    ? (/supabase\.co\/storage\//.test(a.apkUrl) && !a.apkUrl.includes("?")
        ? `${a.apkUrl}?download=${encodeURIComponent(a.slug)}.apk`
        : a.apkUrl)
    : "";

  // Ways to get the app, most direct first. The first one becomes the big gold button.
  const actions = [
    a.apkUrl && { label: "Download APK", href: apkHref, icon: Download, external: false },
    a.playUrl && { label: "Get it on Google Play", href: a.playUrl, icon: ArrowUpRight, external: true },
    a.iosUrl && { label: "Download on the App Store", href: a.iosUrl, icon: ArrowUpRight, external: true },
    a.webUrl && { label: landscape ? "Open the app" : "Visit website", href: a.webUrl, icon: ArrowUpRight, external: true },
  ].filter(Boolean);

  // The strip of facts under the title, like the row of numbers on a store page.
  const facts = [
    a.platform && { k: "Platform", v: a.platform },
    a.status && { k: "Status", v: a.status },
    a.tags.length > 0 && { k: "Built with", v: a.tags[0] },
  ].filter(Boolean);

  // Screenshots keep their own shape: the image sets the width, only the height is fixed.
  const shotClass = landscape ? "h-[220px] sm:h-[360px]" : "h-[400px] sm:h-[500px]";
  const shotSize = landscape ? { w: 1280, h: 800 } : { w: 270, h: 585 };

  return (
    <>
      <JsonLd data={appLd} />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Applications", path: "/applications" }, { name: a.name, path: `/applications/${a.slug}` }])} />

      {/* ───────── Store-style header ───────── */}
      <section
        className="on-navy relative overflow-hidden"
        style={{ backgroundImage: "radial-gradient(60% 90% at 88% 0%, rgba(182,138,46,.30), transparent 62%)" }}
      >
        <div className="container-x relative z-10 pb-10 pt-8 sm:pb-14 sm:pt-12">
          <nav aria-label="Breadcrumb" className="text-sm text-[#faf7f0]/60">
            <ol className="flex flex-wrap items-center gap-2">
              <li><Link href="/" className="hover:text-white">Home</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link href="/applications" className="hover:text-white">Applications</Link></li>
              <li aria-hidden="true">/</li>
              <li className="text-white" aria-current="page">{a.name}</li>
            </ol>
          </nav>

          <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-9">
            <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-[28px] border border-white/15 bg-white/10 shadow-[0_24px_50px_-14px_rgba(0,0,0,.65)] sm:h-36 sm:w-36 sm:rounded-[34px]">
              {a.icon ? (
                <Image src={a.icon} alt={`${a.name} icon`} fill sizes="144px" priority className="object-cover" />
              ) : (
                <span className="absolute inset-0 flex items-center justify-center font-display text-6xl text-gold-light">{a.name.charAt(0)}</span>
              )}
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-[clamp(2.5rem,6vw,4.2rem)] leading-[1.04] !text-[#faf7f0]">{a.name}</h1>
              <p className="mt-2 text-[0.98rem] font-semibold text-gold-light">{SITE.name}</p>
              {a.tagline && <p className="mt-3 max-w-xl text-[1.05rem] leading-relaxed text-[#faf7f0]/80">{a.tagline}</p>}
            </div>
          </div>

          {facts.length > 0 && (
            <dl
              className="mt-9 grid divide-x divide-white/15 border-y border-white/15 py-4 text-center"
              style={{ gridTemplateColumns: `repeat(${facts.length}, minmax(0, 1fr))` }}
            >
              {facts.map((f) => (
                <div key={f.k} className="min-w-0 px-2">
                  <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[#faf7f0]/55">{f.k}</dt>
                  <dd className="mt-1.5 truncate text-[0.98rem] font-semibold text-[#faf7f0]">{f.v}</dd>
                </div>
              ))}
            </dl>
          )}

          {actions.length > 0 && (
            <div className="mt-8">
              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                {actions.map((x, i) => {
                  const Icon = x.icon;
                  return (
                    <a
                      key={x.label}
                      href={x.href}
                      {...(x.external ? { target: "_blank", rel: "noopener noreferrer" } : { rel: "noopener" })}
                      className={`btn btn-lg w-full justify-center sm:w-auto ${i === 0 ? "btn-gold" : "btn-ghost"}`}
                    >
                      {x.label} <Icon size={17} aria-hidden="true" />
                    </a>
                  );
                })}
              </div>
              {a.apkUrl && (
                <p className="mt-4 max-w-xl text-sm text-[#faf7f0]/60">
                  Android install file. After downloading, open it and allow installs from this source if your phone asks.
                </p>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ───────── Screenshots, edge to edge ───────── */}
      {a.screenshots.length > 0 && (
        <section aria-label="Screenshots" className="pt-10 sm:pt-14">
          <div className="container-x">
            <div className="-mx-5 snap-x snap-mandatory overflow-x-auto scroll-px-5 px-5 pb-4 sm:mx-0 sm:px-0">
              <ul className="flex w-max gap-3 sm:gap-4">
                {a.screenshots.map((src, i) => (
                  <li key={src} className="shrink-0 snap-start">
                    <Image
                      src={src}
                      alt={`${a.name} screenshot ${i + 1}`}
                      width={shotSize.w}
                      height={shotSize.h}
                      sizes={landscape ? "(min-width:640px) 640px, 420px" : "(min-width:640px) 260px, 200px"}
                      quality={80}
                      priority={i === 0}
                      className={`${shotClass} w-auto max-w-none rounded-[18px] border border-line bg-sand`}
                    />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* ───────── About + app info ───────── */}
      <section className="section-tight" aria-label="About the application">
        <div className="container-x">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <h2 className="font-display text-[1.9rem] sm:text-[2.2rem]">About this app</h2>
              <div className="mt-5 space-y-5 text-[1.05rem] leading-relaxed text-ink-2">
                {paragraphs.length > 0
                  ? paragraphs.map((p) => <p key={p.slice(0, 40)}>{p}</p>)
                  : a.tagline && <p>{a.tagline}</p>}
              </div>
              {a.tags.length > 0 && (
                <ul className="mt-7 flex flex-wrap gap-2" aria-label="Built with">
                  {a.tags.map((t) => <li key={t} className="chip">{t}</li>)}
                </ul>
              )}
            </div>

            <aside className="space-y-6 lg:col-span-4">
              <div className="card p-7">
                <h2 className="font-display text-2xl">App info</h2>
                <dl className="mt-5 divide-y divide-line text-[0.95rem]">
                  {a.platform && <div className="flex justify-between gap-4 py-3"><dt className="text-mute">Platform</dt><dd className="text-right font-semibold text-ink">{a.platform}</dd></div>}
                  <div className="flex justify-between gap-4 py-3"><dt className="text-mute">Status</dt><dd className="text-right font-semibold text-ink">{a.status}</dd></div>
                  <div className="flex justify-between gap-4 py-3"><dt className="text-mute">Developer</dt><dd className="text-right font-semibold text-ink">{SITE.name}</dd></div>
                </dl>
              </div>
              <div className="on-navy p-7">
                <p className="font-display text-2xl text-[#faf7f0]">Want an app like this?</p>
                <p className="mt-2 text-[0.95rem]">Tell us the idea. We will reply with a clear plan, timeline and price.</p>
                <Link href="/contact" className="btn btn-gold mt-6 w-full justify-center">
                  Build an app with us <ArrowRight size={16} className="arrow" aria-hidden="true" />
                </Link>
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
