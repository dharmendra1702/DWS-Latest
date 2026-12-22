import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { projectWalkthroughs } from "@/lib/project-walkthroughs";
import { SERVICES, SITE } from "@/lib/content";
import { getWork, getWorkBySlug } from "@/lib/data";
import { pageMeta, breadcrumbLd } from "@/lib/seo";
import JsonLd from "../../../components/JsonLd";
import PageHero from "../../../components/PageHero";
import WorkCard from "../../../components/WorkCard";
import CtaBand from "../../../components/CtaBand";
import ProjectBlocks, { LeadBlocks, splitBlocks } from "../../../components/ProjectBlocks";

export const revalidate = 300;

export async function generateStaticParams() {
  const all = await getWork();
  return all.filter((w) => w.hasCase).map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const w = await getWorkBySlug(slug);
  if (!w || !w.hasCase) return { title: "Project not found", robots: { index: false, follow: false } };
  const firstText = w.blocks.find((b) => b.type === "text" && b.body)?.body || "";
  return pageMeta({
    title: `${w.name} — ${w.category || "Project"} Case Study`,
    description: (w.summary || firstText || w.caseStudy || `${w.name}, a website built by Dharma Web Services.`).slice(0, 158),
    path: `/work/${w.slug}`,
    images: w.image ? [{ url: w.image, alt: `${w.name} project preview` }] : undefined,
  });
}

export default async function CaseStudy({ params }) {
  const { slug } = await params;
  const [w, all] = await Promise.all([getWorkBySlug(slug), getWork()]);
  if (!w || !w.hasCase) notFound();
  const service = SERVICES.find((s) => s.planning.projects.includes(w.slug));
  const more = all.filter((x) => x.hasCase && x.image && x.showCard && x.slug !== w.slug).slice(0, 3);
  const { lead, rest } = splitBlocks(w.blocks);
  const walkthrough = !w.caseStudy && !w.blocks.length ? projectWalkthroughs[w.slug] : null;
  const paragraphs = w.caseStudy ? w.caseStudy.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean) : [];

  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Work", path: "/work" }, { name: w.name, path: `/work/${w.slug}` }])} />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "CreativeWork",
        name: w.name, description: w.summary || undefined,
        url: `${SITE.url}/work/${w.slug}`,
        image: w.image ? new URL(w.image, SITE.url).href : undefined,
        creator: { "@type": "Organization", name: SITE.name, url: SITE.url },
      }} />
      <PageHero
        eyebrow={w.category || "Project"}
        title={w.name}
        intro={w.summary}
        crumbs={[{ label: "Work", href: "/work" }, { label: w.name }]}
      >
        {w.url && (
          <a href={w.url} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-lg">
            Visit live site <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        )}
      </PageHero>

      <section className="section" aria-label="Case study">
        <div className="container-x">
          {w.image && (
            <div className="card overflow-hidden shadow-lift">
              <div className="relative aspect-[16/9] bg-sand">
                <Image src={w.image} alt={`${w.name} website screenshot`} fill priority sizes="(min-width:1200px) 1136px, 100vw" className="object-cover object-top" />
              </div>
            </div>
          )}

          <div className="mt-14 grid gap-12 lg:grid-cols-12">
            <div className="prose-dws blog lg:col-span-8">
              {walkthrough ? (
                <>
                  <h2 className="!mt-0">How the site works</h2>
                  {walkthrough.map(([title, text], index) => (
                    <section key={title} className="mt-7 border-t border-line pt-6">
                      <h3 className="!mt-0"><span className="mr-3 text-gold-ink" aria-hidden="true">0{index + 1}</span>{title}</h3>
                      <p>{text}</p>
                    </section>
                  ))}
                </>
              ) : (
                <>
                  <h2 className="!mt-0">About the project</h2>
                  {!paragraphs.length && !w.blocks.length && <p>{w.summary}</p>}
                </>
              )}
              {paragraphs.map((p) => <p key={p.slice(0, 40)}>{p}</p>)}
              <LeadBlocks blocks={lead} />
              {w.result && (<><h2>Result</h2><p>{w.result}</p></>)}
            </div>
            <aside className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
              <div className="card p-7 text-sm">
                <dl className="space-y-5">
                  {w.client && (<div><dt className="font-semibold text-ink">Client</dt><dd className="mt-1 text-ink-2">{w.client}</dd></div>)}
                  {w.category && (<div><dt className="font-semibold text-ink">Category</dt><dd className="mt-1 text-ink-2">{w.category}</dd></div>)}
                  {w.year && (<div><dt className="font-semibold text-ink">Year</dt><dd className="mt-1 text-ink-2">{w.year}</dd></div>)}
                  {w.timeline && (<div><dt className="font-semibold text-ink">Timeline</dt><dd className="mt-1 text-ink-2">{w.timeline}</dd></div>)}
                  {w.services.length > 0 && (
                    <div>
                      <dt className="font-semibold text-ink">What we did</dt>
                      <dd className="mt-1 text-ink-2">{w.services.join(" · ")}</dd>
                    </div>
                  )}
                  {w.showStack && w.tags.length > 0 && (
                    <div>
                      <dt className="font-semibold text-ink">Built with</dt>
                      <dd className="mt-2"><ul className="flex flex-wrap gap-1.5">{w.tags.map((t) => <li key={t} className="chip">{t}</li>)}</ul></dd>
                    </div>
                  )}
                </dl>
                {service && <Link className="link-underline mt-6 inline-block" href={`/services/${service.slug}`}>{service.heading}</Link>}
                {service && <Link className="link-underline mt-4 block" href={`/blog/${service.planning.guide}`}>Read the planning guide</Link>}
                <Link href={service ? `/contact?service=${service.slug}` : "/contact"} className="btn btn-primary mt-7 w-full">Start a similar project <ArrowRight size={16} className="arrow" aria-hidden="true" /></Link>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <ProjectBlocks blocks={rest} name={w.name} />

      {more.length > 0 && (
        <section className="section-tight border-t border-line" aria-label="More projects">
          <div className="container-x">
            <h2 className="eyebrow">More work</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {more.map((x) => <WorkCard key={x.id} w={x} />)}
            </div>
          </div>
        </section>
      )}
      <CtaBand service={service?.slug} />
    </>
  );
}
