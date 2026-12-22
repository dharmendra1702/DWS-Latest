import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { getAllPosts } from "@/lib/blog";
import { SITE, HERO_SLUG, STATS, SERVICES, REASONS, STEPS, FAQS } from "@/lib/content";
import AppCard from "../components/AppCard";
import { getApplications, getWork, getPackages, getTestimonials } from "@/lib/data";
import { pageMeta, orgJsonLd } from "@/lib/seo";
import JsonLd from "../components/JsonLd";
import SectionHead from "../components/SectionHead";
import ServiceIcon from "../components/ServiceIcon";
import WorkCard from "../components/WorkCard";
import PackageCards from "../components/PackageCards";
import Testimonials from "../components/Testimonials";
import Faq from "../components/Faq";
import CtaBand from "../components/CtaBand";

export const revalidate = 300;

export const metadata = pageMeta({
  title: "Website Design & Development in Bangalore | Dharma Web Services",
  description:
    "Dharma Web Services designs business websites, online stores and custom web apps in Bangalore. Explore our work, compare packages and get a project quote.",
  path: "/",
  absoluteTitle: true,
});

export default async function Home() {
  const [work, plans, testimonials, apps] = await Promise.all([getWork(), getPackages(), getTestimonials(), getApplications()]);

  const withImage = work.filter((w) => w.image);
  // Cards: only projects switched on as a card in the Vault, featured ones first.
  const cardWork = withImage.filter((w) => w.showCard);
  const featured = [...cardWork.filter((w) => w.featured), ...cardWork.filter((w) => !w.featured)].slice(0, 4);
  // Project shown beside the headline: the one marked "home-page hero" in the Vault,
  // otherwise HERO_SLUG from lib/content.js. It does not need to be shown as a card.
  const heroShot =
    withImage.find((w) => w.isHero) || withImage.find((w) => w.slug === HERO_SLUG) || cardWork[0] || withImage[0];
  const logos = work.filter((w) => w.logo && w.showLogo);

  return (
    <>
      <JsonLd data={orgJsonLd} />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "WebSite",
        name: SITE.name, alternateName: SITE.short, url: SITE.url,
        publisher: { "@id": orgJsonLd["@id"] },
      }} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQS.slice(0, 6).map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }}
      />

      {/* ── Hero ───────────────────────────────────────────── */}
      <section className="hero-glow studio-hero relative overflow-hidden">
        <div className="container-x relative z-10 grid items-center gap-9 pb-12 pt-12 sm:pb-20 sm:pt-20 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <p className="eyebrow">Dharma Web Services · Design &amp; development</p>
            <h1 className="display-xl mt-6">
              Websites for <em className="block">Bangalore businesses.</em>
            </h1>
            <p className="lede mt-8 max-w-xl">
              Help customers request a quote, book a service or place an order.
              We design and build business websites, online stores and custom web apps.
              Compare our <Link prefetch={false} href="/pricing" className="link-underline">website packages</Link>.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link href="/contact" prefetch={false} className="btn btn-gold btn-lg">
                Start a project <ArrowRight size={17} className="arrow" aria-hidden="true" />
              </Link>
              <Link href="/work" prefetch={false} className="btn btn-ghost btn-lg">See our work</Link>
            </div>
          </div>

          {heroShot?.image && (
            <div className="relative lg:col-span-5">
              <Link
                href={heroShot.hasCase ? `/work/${heroShot.slug}` : "/work"}
                className="frame studio-feature group block bg-paper"
                prefetch={false}
              >
                <div className="feature-window absolute left-3 top-3 h-16 w-20 bg-sand lg:relative lg:left-auto lg:top-auto lg:h-auto lg:w-full lg:aspect-[16/11] lg:border lg:border-line">
                  <Image src={heroShot.image} alt={`${heroShot.name} website preview`} fill sizes="(min-width:1024px) 480px, 80px" loading="eager" className="object-cover object-top" />
                </div>
                <div className="flex min-h-[88px] items-center gap-4 border border-line p-3 pl-[108px] lg:min-h-0 lg:border-t-0 lg:px-5 lg:py-4">
                  <div className="min-w-0 flex-1">
                    <span className="text-[0.65rem] font-semibold uppercase tracking-[0.17em] text-gold-ink">Featured work</span>
                    <p className="font-display text-xl text-ink truncate">{heroShot.name}</p>
                  </div>
                  <ArrowUpRight size={21} className="mr-1 text-ink" aria-hidden="true" />
                </div>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* ── Stats band ─────────────────────────────────────── */}
      <section aria-label="At a glance" className="on-navy">
        <dl className="container-x grid grid-cols-2 lg:grid-cols-4">
          {STATS.map((s, i) => (
            <div key={s.label} className={`py-8 sm:py-10 ${i % 2 === 1 ? "border-l border-[#faf7f0]/15 pl-5 sm:pl-8" : ""} ${i > 1 ? "border-t border-[#faf7f0]/15 lg:border-t-0" : ""} ${i > 0 ? "lg:border-l lg:border-[#faf7f0]/15 lg:pl-8" : ""}`}>
              <dt className="sr-only">{s.label}</dt>
              <dd className="num-serif text-[2.5rem] leading-none text-gold-light sm:text-[3rem]">{s.value}</dd>
              <dd className="mt-2 text-sm text-[#faf7f0]/75">{s.label}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ── Services ───────────────────────────────────────── */}
      <section className="section" aria-labelledby="services-h">
        <div className="container-x">
          <SectionHead
            no="01"
            eyebrow="What we do"
            title={<span id="services-h">Everything your business needs <em>online</em></span>}
            lede="From a first landing page to a full custom platform — one studio, one point of contact."
          />
          <div className="mt-14 lg:ml-[248px]">
            {SERVICES.map((s, i) => (
              <Link key={s.slug} href={`/services/${s.slug}`} prefetch={false} className="row-link group">
                <span className="num-serif text-2xl text-gold-ink">0{i + 1}</span>
                <h3 className="font-display text-[1.6rem] leading-tight sm:text-[1.9rem]">{s.title}</h3>
                <p className="col-span-2 col-start-2 text-[0.95rem] text-ink-2 md:col-span-1 md:col-start-auto">{s.short}</p>
                <ArrowUpRight size={22} className="row-start-1 col-start-3 text-ink transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 md:row-start-auto md:col-start-auto" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured work ──────────────────────────────────── */}
      {featured.length > 0 && (
        <section className="section surface border-y border-line" aria-labelledby="work-h">
          <div className="container-x">
            <SectionHead no="02" eyebrow="Selected work" title={<span id="work-h">Real projects, <em>real clients</em></span>} />
            <div className="mt-14 grid gap-6 md:grid-cols-2">
              {featured.map((w, i) => <WorkCard key={w.id} w={w} index={i} motion="home" />)}
            </div>
            <div className="mt-10 flex justify-center">
              <Link href="/work" className="btn btn-ghost">
                View all work <ArrowRight size={16} className="arrow" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {apps.length > 0 && (
        <section className="section-tight border-b border-line bg-sand" aria-labelledby="apps-h">
          <div className="container-x">
            <div className="flex flex-wrap items-end justify-between gap-5">
              <div>
                <p className="eyebrow">Our products</p>
                <h2 id="apps-h" className="display-md mt-3">Apps by <em>Dharma Web Services</em></h2>
              </div>
              <Link href="/applications" className="btn btn-ghost">
                Explore all apps <ArrowRight size={16} className="arrow" aria-hidden="true" />
              </Link>
            </div>
            <ul className="mt-9 grid gap-6 md:grid-cols-3">
              {apps.slice(0, 3).map((a) => <li key={a.id} className="min-w-0"><AppCard a={a} /></li>)}
            </ul>
          </div>
        </section>
      )}

      {/* ── Why us ─────────────────────────────────────────── */}
      <section className="section" aria-labelledby="why-h">
        <div className="container-x">
          <SectionHead
            no="03"
            eyebrow="Why choose us"
            title={<span id="why-h">Premium quality, <em>honest</em> terms</span>}
            lede="A small studio that answers its own WhatsApp, ships quickly and hands over everything."
          />
          <ul className="mt-14 grid border-l border-t border-line-2 sm:grid-cols-2 lg:grid-cols-3">
            {REASONS.map((r) => (
              <li key={r.title} className="border-b border-r border-line-2 p-7 sm:p-9">
                <ServiceIcon name={r.icon} size={18} />
                <h3 className="mt-5 font-display text-[1.4rem] leading-tight">{r.title}</h3>
                <p className="mt-2 text-[0.93rem] text-ink-2">{r.desc}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Process ────────────────────────────────────────── */}
      <section className="section surface border-y border-line" aria-labelledby="process-h">
        <div className="container-x">
          <SectionHead no="04" eyebrow="How it works" title={<span id="process-h">From first call to <em>launch</em></span>} lede="Six clear steps. You always know what happens next." />
          <ol className="mt-14 grid gap-x-12 md:grid-cols-2 lg:ml-[248px]">
            {STEPS.map((s) => (
              <li key={s.num} className="flex gap-6 border-t border-line-2 py-7">
                <span className="num-serif w-14 shrink-0 text-[2.6rem] leading-[0.9] text-gold-ink">{s.num}</span>
                <div>
                  <h3 className="font-display text-[1.45rem] leading-tight">{s.title}</h3>
                  <p className="mt-2 text-[0.94rem] text-ink-2">{s.desc}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-8 lg:ml-[248px]">
            <Link href="/process" className="btn btn-ghost">Full process <ArrowRight size={16} className="arrow" aria-hidden="true" /></Link>
          </p>
        </div>
      </section>

      <Testimonials items={testimonials} />

      {/* ── Pricing ────────────────────────────────────────── */}
      <section className="section" aria-labelledby="pricing-h">
        <div className="container-x">
          <SectionHead
            center
            eyebrow="Pricing"
            title={<span id="pricing-h">Simple, <em>transparent</em> pricing</span>}
            lede="One-time payment. No subscriptions. No hidden charges. You own everything."
          />
          {plans.length > 0 && <div className="mt-16"><PackageCards plans={plans} motion="home" /></div>}
          <p className="mt-12 text-center text-sm text-mute">
            Need something custom?{" "}
            <Link href="/contact" className="link-underline font-medium text-ink">Let&apos;s talk</Link>
            {" · "}
            <Link href="/pricing" className="link-underline font-medium text-ink">Pricing details</Link>
          </p>
        </div>
      </section>

      {/* ── Client logos ───────────────────────────────────── */}
      {logos.length > 0 && (
        <section className="section-tight border-y border-line bg-paper" aria-label="Clients">
          <div className="container-x">
            <p className="eyebrow center">Trusted by</p>
            <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-12 gap-y-6">
              {logos.map((w) => (
                <li key={w.id}>
                  <a
                    href={w.url || (w.hasCase ? `/work/${w.slug}` : "/work")}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={w.name}
                    className="flex h-12 items-center transition hover:scale-105"
                  >
                    <Image src={w.logo} alt={w.name} width={120} height={48} sizes="120px" className="max-h-12 w-auto max-w-[8.5rem] object-contain" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ── FAQ ────────────────────────────────────────────── */}
      <section className="section" aria-labelledby="faq-h">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHead eyebrow="FAQ" title={<span id="faq-h">Questions, <em>answered</em></span>} />
            <p className="mt-6 text-sm text-ink-2">
              Something else?{" "}
              <a href={SITE.whatsappHello} className="link-underline font-medium text-ink" target="_blank" rel="noopener noreferrer">Ask us on WhatsApp</a>.
            </p>
          </div>
          <div className="lg:col-span-8"><Faq items={FAQS.slice(0, 6)} /></div>
        </div>
      </section>

      <section aria-labelledby="guides-heading" className="section-tight border-t border-line bg-paper">
        <div className="container-x">
          <div className="flex items-center justify-between gap-5">
            <h2 id="guides-heading" className="display-md">Planning a <em>project?</em></h2>
            <Link href="/blog" className="link-underline shrink-0">All guides</Link>
          </div>
          <ul className="mt-8 grid gap-7 md:grid-cols-3">
            {getAllPosts().slice(0, 3).map((post) => (
              <li key={post.slug} className="border-t border-line-2 pt-5">
                <Link className="group block" href={`/blog/${post.slug}`} prefetch={false}>
                  <span className="text-xs font-semibold text-gold-ink">{post.category} · {post.readMinutes} min read</span>
                  <h3 className="mt-3 font-display text-[1.45rem] leading-tight text-ink group-hover:underline">{post.title}</h3>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
