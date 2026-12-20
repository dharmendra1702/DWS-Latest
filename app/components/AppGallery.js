"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";

export default function AppGallery({ name, screenshots, landscape }) {
  const [index, setIndex] = useState(null);
  const dialog = useRef(null);
  const count = screenshots.length;
  const move = (by) => setIndex((i) => (i + by + count) % count);

  return (
    <>
      <div className="-mx-5 snap-x snap-mandatory overflow-x-auto scroll-px-5 px-5 pb-4 sm:mx-0 sm:px-0">
        <ul className="flex w-max gap-4">
          {screenshots.map((src, i) => (
            <li key={src + i} className="shrink-0 snap-start">
              <button type="button" className="block cursor-zoom-in focus-visible:outline-offset-[-3px]"
                aria-label={`Enlarge ${name} screenshot ${i + 1}`}
                onClick={() => { setIndex(i); dialog.current.showModal(); }}>
                <Image src={src} alt={`${name} screenshot ${i + 1}`}
                  width={landscape ? 1280 : 270} height={landscape ? 800 : 585}
                  sizes={landscape ? "(min-width:640px) 640px, 420px" : "(min-width:640px) 260px, 200px"}
                  quality={80}
                  className={`${landscape ? "h-[220px] sm:h-[360px]" : "h-[400px] sm:h-[500px]"} w-auto max-w-none rounded-[18px] border border-line bg-sand`} />
              </button>
            </li>
          ))}
        </ul>
      </div>
      <dialog ref={dialog} className="fixed inset-0 m-auto w-[94vw] max-w-5xl bg-ink p-4 text-white backdrop:bg-black/75"
        aria-label={name + " screenshots"} onClose={() => setIndex(null)}
        onKeyDown={(e) => { if (e.key === "ArrowRight") move(1); if (e.key === "ArrowLeft") move(-1); }}>
        <div className="mb-3 flex items-center justify-between">
          <span aria-live="polite">{name} · {(index ?? 0) + 1} / {count}</span>
          <button className="p-3" aria-label="Close screenshot" onClick={() => dialog.current.close()}><X /></button>
        </div>
        {index !== null && (
          <div className="relative h-[60dvh]">
            <Image fill sizes="94vw" src={screenshots[index]} alt={`${name} screenshot ${index + 1}`} className="object-contain" />
          </div>
        )}
        {count > 1 && (
          <div className="mt-3 flex justify-between">
            <button className="p-3" aria-label="Previous screenshot" onClick={() => move(-1)}><ArrowLeft /></button>
            <button className="p-3" aria-label="Next screenshot" onClick={() => move(1)}><ArrowRight /></button>
          </div>
        )}
      </dialog>
    </>
  );
}
