import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const PIN_ROT = [-9, 6, -6, 8, -7, 5, -5, 9, -8];
const PIN_DX = [-16, 12, 14, -12, 18, -10, 10, -16, 12];

// One project. Links to the case-study page when there is one, otherwise to the live site.
export default function WorkCard({ w, motion = "none", index = 0, priority = false, sizes = "(min-width:1280px) 760px, (min-width:640px) 50vw, 100vw" }) {
  const internal = w.hasCase;
  const href = internal ? `/work/${w.slug}` : w.url || undefined;
  const Wrapper = internal ? Link : w.url ? "a" : "article";
  // Case-study pages load when clicked, not in the background while the home page is still loading.
  const extra = internal ? { prefetch: false } : w.url ? { target: "_blank", rel: "noopener noreferrer" } : {};

  const key = motion === "home" ? "hw" : motion === "page" ? "pw" : null;
  return (
    <div
      data-sr={key || undefined}
      style={key === "hw" ? { "--rot": PIN_ROT[index % 9], "--dx": PIN_DX[index % 9] } : undefined}
      className="relative h-full"
    >
    <Wrapper
      href={href}
      {...extra}
      className="card card-hover group flex h-full flex-col overflow-hidden"
    >
      <div className="sr-media relative aspect-[16/10] overflow-hidden border-b border-line bg-sand">
        {w.image ? (
          <Image
            src={w.image}
            alt={`${w.name} website preview`}
            fill
            sizes={sizes}
            quality={80}
            priority={priority}
            className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
          />
        ) : w.logo ? (
          <Image src={w.logo} alt="" width={160} height={80} sizes="160px" className="absolute inset-0 m-auto max-h-16 w-auto max-w-[60%] object-contain" />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center font-display text-5xl text-gold-ink">
            {w.name.charAt(0)}
          </span>
        )}
      </div>
      <div className="sr-body flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            {w.category && <p className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-gold-ink">{w.category}</p>}
            <h3 className="mt-1.5 font-display text-[1.7rem] leading-tight">{w.name}</h3>
          </div>
          <ArrowUpRight size={18} className="mt-1 shrink-0 text-mute transition-colors group-hover:text-ink" aria-hidden="true" />
        </div>
        {w.summary && <p className="mt-3 text-[0.92rem] text-ink-2">{w.summary}</p>}
        {w.tags.length > 0 && (
          <ul className="mt-auto flex flex-wrap gap-1.5 pt-5">
            {w.tags.slice(0, 4).map((t) => <li key={t} className="chip">{t}</li>)}
          </ul>
        )}
      </div>
    </Wrapper>
    <i aria-hidden="true" className="sr-shelf" />
    </div>
  );
}