import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { SERVICES, SITE } from "@/lib/content";
import { getAllPosts, getPost } from "@/lib/blog";
import { getPackages, getWork } from "@/lib/data";
import { pageMeta, breadcrumbLd } from "@/lib/seo";
import JsonLd from "../../../components/JsonLd";
import PageHero from "../../../components/PageHero";
import SectionHead from "../../../components/SectionHead";
import Faq from "../../../components/Faq";
import CtaBand from "../../../components/CtaBand";

export const revalidate = 300;

export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const s = SERVICES.find((x) => x.slug === slug);
  if (!s) return {};
  return pageMeta({
    title: `${s.heading} in Bangalore | DWS`,
    absoluteTitle: true,
    description: s.description,
    path: `/services/${s.slug}`,
  });
}

export default async function ServicePage({ params }) {
  const { slug } = await params;
  const s = SERVICES.find((x) => x.slug === slug);
  if (!s) notFound();
  const care = s.slug === "seo-and-maintenance";
  const [plans, projects] = await Promise.all([
    care ? [] : getPackages(),
    s.planning.projects.length ? getWork() : [],
  ]);
  const business = plans.find((p) => p.startingAt);
  const from = s.slug === "business-websites" && plans.length
    ? Math.min(...plans.map((p) => p.price)) : business?.price;
  const examples = projects.filter((w) => w.showCard && w.hasCase && s.planning.projects.includes(w.slug));
  const guide = getPost(s.planning.guide);
  const extraGuide = getAllPosts().find((post) => post.service === s.slug);
  const others = SERVICES.filter((x) => x.slug !== s.slug);

  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Services", path: "/services" }, { name: s.title, path: `/services/${s.slug}` }])} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: s.heading,
          serviceType: s.heading,
          url: `${SITE.url}/services/${s.slug}`,
          description: s.intro,
          provider: { "@type": "ProfessionalService", "@id": `${SITE.url}/#organization`, name: SITE.name, url: SITE.url },
          areaServed: ["IN", "GB", "AE", "US"],
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: s.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }}
      />

      <PageHero
        eyebrow={SITE.city}
        title={s.heading}
        intro={s.intro}
        crumbs={[{ label: "Services", href: "/services" }, { label: s.title }]}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link href={`/contact?service=${s.slug}`} className="btn btn-primary btn-lg">
            {care ? "Discuss maintenance" : "Get a quote"} <ArrowRight size={17} className="arrow" aria-hidden="true" />
          </Link>
          {care ? (
            <Link href="/contact?service=seo-audit" className="btn btn-ghost btn-lg">Request an SEO audit</Link>
          ) : (
            <Link href="/work" className="btn btn-ghost btn-lg">See our work</Link>
          )}
        </div>
      </PageHero>

      {care && (
        <section className="section-tight border-b border-line bg-sand" aria-label="Support options">
          <div className="container-x grid gap-9 md:grid-cols-2 md:gap-16">
            <div>
              <p className="eyebrow">Repairs and ongoing care</p>
              <h2 className="display-md mt-4">Something stopped working?</h2>
              <p className="mt-4">If a customer fills in your form but the enquiry never arrives, the fault could be in the form, the website or email delivery. Send the public page link and tell us what you expected to happen.</p>
              <p className="mt-3">A broken form may need a single repair. For regular edits, backups and updates, tell us what changes each month so we can quote for ongoing support.</p>
              <Link className="link-underline mt-5 inline-block" href="/contact?service=seo-and-maintenance">Describe a website issue</Link>
            </div>
            <div>
              <p className="eyebrow">Technical SEO audit</p>
              <h2 className="display-md mt-4">Customers can’t find a page?</h2>
              <p className="mt-4">Share the URL and what customers would search for. We review how search engines reach the page, how it loads on a phone and which issues to address first.</p>
              <p className="mt-3"><strong>Example finding.</strong> A service link points to a removed page. The report identifies the broken link, suggests the current destination and explains how to check the repair. We agree on any implementation work before starting.</p>
              <Link className="link-underline mt-5 inline-block" href="/contact?service=seo-audit">Ask for a site review</Link>
            </div>
          </div>
        </section>
      )}

      <section className="section" aria-labelledby="incl-h">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHead eyebrow="What's included" title={<span id="incl-h">What you <em>get</em></span>} />
            <p className="mt-6 text-[0.98rem] text-ink-2"><strong className="text-ink">Who it&apos;s for: </strong>{s.forWho}</p>
            <ul className="mt-6 flex flex-wrap gap-2">{s.stack.map((t) => <li key={t} className="chip">{t}</li>)}</ul>
          </div>
          <ul className="card reveal grid content-start gap-4 p-7 sm:p-9 lg:col-span-7">
            {s.includes.map((x) => (
              <li key={x} className="flex items-start gap-3 text-[1rem] text-ink-2">
                <Check size={18} strokeWidth={2.2} className="mt-1 shrink-0 text-gold-ink" aria-hidden="true" />
                {x}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section-tight border-t border-line" aria-labelledby="planning-h">
        <div className="container-x grid gap-8 lg:grid-cols-12">
          <h2 id="planning-h" className="display-md lg:col-span-5">{s.planning.question}</h2>
          <div className="space-y-5 lg:col-span-7">
            {s.planning.steps.map((text) => <p key={text}>{text}</p>)}
            <ul className="space-y-3 font-medium text-ink">
              {examples.map((w) => (
                <li key={w.slug}>
                  <Link className="link-underline" href={`/work/${w.slug}`}>View the {w.name} case study</Link>
                </li>
              ))}
              {extraGuide && <li><Link className="link-underline" href={`/blog/${extraGuide.slug}`}>{extraGuide.title}</Link></li>}
              {guide && <li><Link className="link-underline" href={`/blog/${guide.slug}`}>{guide.title}</Link></li>}
              {!care && from == null && <li><Link className="link-underline" href="/pricing">Compare website packages</Link></li>}
            </ul>
          </div>
        </div>
      </section>

      {from != null && (
        <section className="section-tight border-y border-line bg-sand" aria-labelledby="from-h">
          <div className="container-x flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <p className="eyebrow">Pricing</p>
              <h2 id="from-h" className="display-md mt-3">
                {s.slug === "business-websites" ? "Website packages start at" : "Business package starts at"}{" "}
                <em>₹{from.toLocaleString("en-IN")}</em>
              </h2>
              <p className="mt-2 text-ink-2">{s.slug === "online-stores"
                ? "Your store quote depends on the catalogue, checkout and delivery rules. Payment provider fees are separate."
                : s.slug === "web-apps"
                  ? "This is a package starting price. We quote your app after reviewing roles, screens and integrations."
                  : "The final quote depends on your pages, content and features."}</p>
            </div>
            <Link href="/pricing" className="btn btn-primary btn-lg shrink-0">See packages <ArrowRight size={17} className="arrow" aria-hidden="true" /></Link>
          </div>
        </section>
      )}

      <section className="section" aria-labelledby="faq-h">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4"><SectionHead eyebrow="FAQ" title={<span id="faq-h">Common <em>questions</em></span>} /></div>
          <div className="lg:col-span-8"><Faq items={s.faqs} /></div>
        </div>
      </section>

      <section className="section-tight border-t border-line" aria-label="Other services">
        <div className="container-x">
          <h2 className="eyebrow">More services</h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-3">
            {others.map((o) => (
              <li key={o.slug}>
                <Link href={`/services/${o.slug}`} className="card card-hover block p-6">
                  <h3 className="font-display text-[1.4rem] leading-tight">{o.title}</h3>
                  <p className="mt-2 text-sm text-ink-2">{o.tagline}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      {care ? (
        <CtaBand service={s.slug} title={<>Need help with <em>your site?</em></>} action="Discuss a repair"
          text="Send the public URL and a short description of the issue. Please leave out passwords and customer details." />
      ) : <CtaBand service={s.slug} />}
    </>
  );
}
