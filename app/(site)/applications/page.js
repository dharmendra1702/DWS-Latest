import { SITE } from "@/lib/content";
import { getApplications } from "@/lib/data";
import { pageMeta, breadcrumbLd } from "@/lib/seo";
import JsonLd from "../../components/JsonLd";
import PageHero from "../../components/PageHero";
import AppRow from "../../components/AppRow";
import CtaBand from "../../components/CtaBand";

export const revalidate = 300;

export const metadata = pageMeta({
  title: "Mobile & Web Applications by DWS",
  description:
    "Mobile and web applications designed and built by Dharma Web Services, beyond client websites — our own products and custom apps.",
  path: "/applications",
});

export default async function ApplicationsPage() {
  const apps = await getApplications();

  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Applications", path: "/applications" }])} />
      {apps.length > 0 && <JsonLd data={{
        "@context": "https://schema.org", "@type": "ItemList",
        itemListElement: apps.map((app, i) => ({
          "@type": "ListItem", position: i + 1, name: app.name,
          url: `${SITE.url}/applications/${app.slug}`,
        })),
      }} />}
      <PageHero
        eyebrow="Applications"
        title={<>Mobile and web <em>applications</em></>}
        intro="Explore apps by Dharma Web Services. Open a product page for screenshots, supported platforms and available downloads."
        crumbs={[{ label: "Applications" }]}
      />

      <section className="section" aria-label="Applications">
        <div className="container-x">
          <h2 className="sr-only">Applications</h2>
          {apps.length > 0 ? (
            <ul className="mx-auto flex max-w-6xl flex-col gap-8">
              {apps.map((a) => <li key={a.id}><AppRow a={a} /></li>)}
            </ul>
          ) : (
            <div className="card mx-auto max-w-xl p-10 text-center">
              <p className="font-display text-2xl text-ink">Applications are on the way.</p>
              <p className="mt-3 text-ink-2">Check back for product details and download links.</p>
            </div>
          )}
        </div>
      </section>
      <CtaBand
        title={<>Have an app <em>in mind?</em></>}
        text="Tell us what you want to build. We'll reply with a clear plan, timeline and price — no obligation."
      />
    </>
  );
}
