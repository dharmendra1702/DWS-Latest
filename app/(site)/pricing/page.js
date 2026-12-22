import Link from "next/link";
import { BadgeCheck, CalendarClock, KeyRound, Smartphone } from "lucide-react";
import { getPackages } from "@/lib/data";
import { FAQS, REASONS } from "@/lib/content";
import { pageMeta, breadcrumbLd } from "@/lib/seo";
import JsonLd from "../../components/JsonLd";
import PageHero from "../../components/PageHero";
import PackageCards from "../../components/PackageCards";
import SectionHead from "../../components/SectionHead";
import ServiceIcon from "../../components/ServiceIcon";
import Faq from "../../components/Faq";
import CtaBand from "../../components/CtaBand";

export const revalidate = 300;

export async function generateMetadata() {
  const plans = await getPackages();
  const from = plans.length ? " from ₹" + Math.min(...plans.map((p) => p.price)).toLocaleString("en-IN") : "";
  return pageMeta({
    title: "Website Development Pricing" + from,
    description: plans.length
      ? "Compare website development packages" + from + ", see what each includes and request a custom quote from Dharma Web Services."
      : "Request a custom website development quote from Dharma Web Services. Discuss your project scope, timeline and budget.",
    path: "/pricing",
  });
}

const PRICING_FAQ_Q = [
  "Do I need to pay anything upfront?",
  "Will I own the website and code?",
  "What if I'm not happy with the design?",
  "Do you provide hosting?",
  "How long does it take to build my website?",
];

const GLANCE = [
  { Icon: BadgeCheck, title: "One-time build fee", text: "Ask about domain renewal, hosting and any ongoing support separately." },
  { Icon: KeyRound, title: "You own everything", text: "The website and its code are yours." },
  { Icon: Smartphone, title: "Mobile responsive", text: "Looks right on phones, tablets and desktops." },
  { Icon: CalendarClock, title: "Delivered in 7–14 days", text: "A clear timeline, agreed before we start." },
];

export default async function PricingPage() {
  const plans = await getPackages();
  const faqs = FAQS.filter((f) => PRICING_FAQ_Q.includes(f.q));

  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Pricing", path: "/pricing" }])} />
      {plans.length > 0 && <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Website packages",
          itemListElement: plans.map((p, i) => ({
            "@type": "ListItem",
            position: i + 1,
            item: {
              "@type": "Offer", name: p.name, description: p.desc,
              ...(p.startingAt
                ? { priceSpecification: { "@type": "PriceSpecification", minPrice: p.price, priceCurrency: "INR" } }
                : { price: p.price, priceCurrency: "INR" }),
            },
          })),
        }}
      />}
      <PageHero
        eyebrow="Pricing"
        title={<>Website development <em>packages</em></>}
        intro="Compare one-time build fees for your project. The right choice depends on what customers need to do and what your team needs to manage."
        crumbs={[{ label: "Pricing" }]}
      />

      <section className="border-b border-line bg-sand" aria-label="At a glance">
        <div className="container-x py-12 sm:py-16">
          <p className="eyebrow">At a glance</p>
          <ul className="mt-7 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {GLANCE.map(({ Icon, title, text }, j) => (
              <li key={title} data-sr="ps" style={{ "--j": j }} className="flex gap-4">
                <span className="icon-tile"><Icon size={18} aria-hidden="true" /></span>
                <div>
                  <h2 className="text-[1.02rem] font-semibold text-ink">{title}</h2>
                  <p className="mt-1 text-[0.9rem] text-ink-2">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" aria-label="Packages">
        <div className="container-x">
          <h2 className="sr-only">Packages</h2>
          <PackageCards plans={plans} motion="page" />
          <p className="mt-14 text-center text-sm text-mute">
            {plans.length ? "Prices are in Indian rupees (INR). Need something different?" : "Tell us about your project for tailored pricing."}{" "}
            <Link href="/contact" className="link-underline font-medium text-ink">Ask for a custom quote</Link>.
          </p>
        </div>
      </section>

      <section className="section-tight border-t border-line" aria-labelledby="compare-h">
        <div className="container-x grid gap-9 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow">Compare the scope</p>
            <h2 id="compare-h" className="display-md mt-4">What should visitors <em>be able to do?</em></h2>
            <p className="mt-5">For a first-year budget, add the build fee, domain and hosting, then allow for any paid tools, payment processing and ongoing updates.</p>
            <Link className="link-underline mt-5 inline-block" href="/blog/how-much-does-a-website-cost-in-india">See how to compare two quotes</Link>
          </div>
          <dl className="divide-y divide-line border-y border-line lg:col-span-7">
            <div className="py-6">
              <dt><Link className="link-underline font-semibold" href="/services/business-websites">Request a quote</Link></dt>
              <dd className="mt-2">One offer may need just a landing page and a form. A builder with several projects may need a gallery, service pages and a quote form. A public site can do this without customer accounts.</dd>
            </div>
            <div className="py-6">
              <dt><Link className="link-underline font-semibold" href="/services/online-stores">Place and pay for an order</Link></dt>
              <dd className="mt-2">List your products, variants and delivery rules. Include the time needed to upload products and set up checkout when comparing store quotes.</dd>
            </div>
            <div className="py-6">
              <dt><Link className="link-underline font-semibold" href="/services/web-apps">Sign in and manage work</Link></dt>
              <dd className="mt-2">A staff dashboard needs accounts, permissions and a database. {plans.some((plan) => plan.startingAt) && "Use the Business starting price as a reference. "}The final estimate depends on the tasks and integrations you need.</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="section border-y border-line bg-sand" aria-labelledby="incl-h">
        <div className="container-x">
          <SectionHead center eyebrow="Every project" title={<span id="incl-h">Always <em>included</em></span>} />
          <ul className="mt-14 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {REASONS.map((r) => (
              <li key={r.title} className="reveal flex gap-4">
                <ServiceIcon name={r.icon} size={18} />
                <div>
                  <h3 className="text-[1.02rem] font-semibold text-ink">{r.title}</h3>
                  <p className="mt-1.5 text-[0.93rem] text-ink-2">{r.desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" aria-labelledby="faq-h">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4"><SectionHead eyebrow="FAQ" title={<span id="faq-h">Pricing <em>questions</em></span>} /></div>
          <div className="lg:col-span-8"><Faq items={faqs} /></div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
