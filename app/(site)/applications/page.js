import { getApplications } from "@/lib/data";
import { pageMeta, breadcrumbLd } from "@/lib/seo";
import JsonLd from "../../components/JsonLd";
import PageHero from "../../components/PageHero";
import AppRow from "../../components/AppRow";
import CtaBand from "../../components/CtaBand";

export const revalidate = 300;

export const metadata = pageMeta({
  title: "Applications — Apps We Have Built",
  description:
    "Mobile and web applications designed and built by Dharma Web Services, beyond client websites — our own products and custom apps.",
  path: "/applications",
});

export default async function ApplicationsPage() {
  const apps = await getApplications();

  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Applications", path: "/applications" }])} />
      <PageHero
        eyebrow="Applications"
        title={<>Apps we have <em>built and shipped.</em></>}
        intro="Beyond websites, we design and build full applications. These are products we have made, from first idea to a working release."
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
              <p className="mt-3 text-ink-2">We are putting the finishing touches on our first releases. Check back soon.</p>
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
