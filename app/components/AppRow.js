import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Download } from "lucide-react";

const STATUS_DOT = { Live: "bg-ok", Beta: "bg-info", "In development": "bg-warn" };

// First paragraph of the description, trimmed to a short teaser.
function teaser(text = "") {
  const first = text.split(/\n\s*\n/)[0]?.trim() || "";
  return first.length > 200 ? `${first.slice(0, 197).replace(/\s+\S*$/, "")}…` : first;
}

// Where the app can be got. Shown as plain labels (the whole row is already one link).
function availability(a) {
  const out = [];
  if (a.apkUrl) out.push({ label: "Android APK", icon: true });
  if (a.playUrl) out.push({ label: "Google Play" });
  if (a.iosUrl) out.push({ label: "App Store" });
  if (a.webUrl) out.push({ label: a.platform === "Web" || a.platform === "Desktop" ? "Open the app" : "Website" });
  return out;
}

// Small screenshot previews. Sizes are tiny on purpose: they are previews, the full set lives on the app page.
function Preview({ a }) {
  const landscape = a.platform === "Web" || a.platform === "Desktop";
  const shots = a.screenshots.slice(0, landscape ? 1 : 3);

  if (shots.length === 0) {
    return (
      <div className="relative flex aspect-[4/3] items-center justify-center rounded-[22px] border border-line bg-gold-soft">
        <div className="relative h-24 w-24 overflow-hidden rounded-[24px] border border-line bg-paper shadow-sm">
          {a.icon ? (
            <Image src={a.icon} alt="" fill sizes="128px" className="object-cover" />
          ) : (
            <span className="absolute inset-0 flex items-center justify-center font-display text-4xl text-gold-ink">{a.name.charAt(0)}</span>
          )}
        </div>
      </div>
    );
  }

  if (landscape) {
    return (
      <div className="relative aspect-[16/10] overflow-hidden rounded-[18px] border border-line bg-sand">
        <Image src={shots[0]} alt="" fill sizes="(min-width:1024px) 480px, 90vw" quality={75} className="object-cover object-top" />
      </div>
    );
  }

  return (
    <div className="flex items-end justify-center gap-3 rounded-[22px] bg-gold-soft px-4 pb-0 pt-8 sm:gap-4 sm:px-6">
      {shots.map((src, i) => (
        <div
          key={src}
          className={`relative aspect-[9/19] w-[30%] max-w-[150px] overflow-hidden rounded-t-[16px] border border-b-0 border-line bg-sand shadow-sm ${i === 1 ? "-translate-y-3 sm:-translate-y-5" : ""}`}
        >
          <Image src={src} alt="" fill sizes="150px" quality={75} className="object-cover object-top" />
        </div>
      ))}
    </div>
  );
}

// One application as a showcase row: who it is, where to get it, and a peek at the screens.
export default function AppRow({ a }) {
  const where = availability(a);
  const blurb = teaser(a.description);

  return (
    <Link
      href={`/applications/${a.slug}`}
      prefetch={false}
      className="card card-hover group grid gap-8 overflow-hidden p-6 sm:p-9 lg:grid-cols-12 lg:items-center lg:gap-12"
    >
      <div className="lg:col-span-7">
        <div className="flex items-center gap-4">
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-[16px] border border-line bg-sand">
            {a.icon ? (
              <Image src={a.icon} alt="" fill sizes="64px" className="object-cover" />
            ) : (
              <span className="absolute inset-0 flex items-center justify-center font-display text-2xl text-gold-ink">{a.name.charAt(0)}</span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {a.platform && <span className="chip">{a.platform}</span>}
            <span className="chip inline-flex items-center gap-1.5">
              <span className={`inline-block h-1.5 w-1.5 rounded-full ${STATUS_DOT[a.status] || "bg-mute"}`} aria-hidden="true" />
              {a.status}
            </span>
          </div>
        </div>

        <h2 className="mt-6 font-display text-[2rem] leading-tight sm:text-[2.5rem]">{a.name}</h2>
        {a.tagline && <p className="mt-3 text-[1.05rem] text-ink">{a.tagline}</p>}
        {blurb && <p className="mt-4 text-[0.95rem] text-ink-2">{blurb}</p>}

        {where.length > 0 && (
          <ul className="mt-6 flex flex-wrap gap-2" aria-label="Available as">
            {where.map((w) => (
              <li key={w.label} className="chip inline-flex items-center gap-1.5">
                {w.icon && <Download size={12} aria-hidden="true" />}
                {w.label}
              </li>
            ))}
          </ul>
        )}

        <span className="mt-8 inline-flex items-center gap-2 font-semibold text-ink">
          View app <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
        </span>
      </div>

      <div className="lg:col-span-5">
        <Preview a={a} />
      </div>
    </Link>
  );
}
