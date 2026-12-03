import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const STATUS_DOT = { Live: "bg-ok", Beta: "bg-info", "In development": "bg-warn" };

// One application. Always opens its own page under /applications/<slug>.
export default function AppCard({ a, priority = false }) {
  return (
    <Link
      href={`/applications/${a.slug}`}
      prefetch={false}
      className="card card-hover group flex h-full flex-col p-7"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="relative h-[72px] w-[72px] shrink-0 overflow-hidden rounded-[18px] border border-line bg-sand">
          {a.icon ? (
            <Image src={a.icon} alt="" fill sizes="72px" priority={priority} className="object-cover" />
          ) : (
            <span className="absolute inset-0 flex items-center justify-center font-display text-3xl text-gold-ink">
              {a.name.charAt(0)}
            </span>
          )}
        </div>
        <ArrowUpRight size={18} className="mt-1 shrink-0 text-mute transition-colors group-hover:text-ink" aria-hidden="true" />
      </div>

      <h3 className="mt-6 font-display text-[1.7rem] leading-tight">{a.name}</h3>
      {a.tagline && <p className="mt-2.5 text-[0.95rem] text-ink-2">{a.tagline}</p>}

      <div className="mt-auto flex flex-wrap items-center gap-2 pt-6">
        {a.platform && <span className="chip">{a.platform}</span>}
        <span className="chip inline-flex items-center gap-1.5">
          <span className={`inline-block h-1.5 w-1.5 rounded-full ${STATUS_DOT[a.status] || "bg-mute"}`} aria-hidden="true" />
          {a.status}
        </span>
      </div>
    </Link>
  );
}
