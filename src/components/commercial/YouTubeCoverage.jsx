"use client";

import { useState } from "react";
import { site } from "@/lib/site";

export default function YouTubeCoverage() {
  const [playing, setPlaying] = useState(false);
  const id = site.coverageVideoId;
  const embed = `https://www.youtube.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
  const poster = `https://i.ytimg.com/vi/${id}/sddefault.jpg`;
  const fallback = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl border border-white/15 bg-ink-3 shadow-[0_30px_90px_rgba(0,0,0,0.7)]">
      {playing ? (
        <iframe
          className="absolute inset-0 h-full w-full"
          src={embed}
          title="Oxsnow Studio coverage film on YouTube"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : (
        <>
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url("${poster}"), url("${fallback}")`,
              backgroundSize: "cover, cover",
            }}
            role="img"
            aria-label="Oxsnow Studio coverage film thumbnail"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
          <div className="absolute inset-x-5 bottom-5 flex flex-wrap items-end justify-between gap-3 sm:inset-x-7 sm:bottom-7">
            <div>
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.26em] text-white">
                Oxsnow Studio <span className="text-ember">/</span> Coverage
              </p>
              <p className="mt-2 text-sm text-silver-2">Watch the film — plays on YouTube</p>
            </div>
            <button
              type="button"
              onClick={() => setPlaying(true)}
              aria-label="Play the Oxsnow Studio coverage film on YouTube"
              className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-ember/60 bg-ember/15 text-ember transition-all hover:scale-105 hover:bg-ember/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember motion-reduce:transition-none"
            >
              <span aria-hidden="true" className="ml-1 h-0 w-0 border-y-[9px] border-l-[14px] border-y-transparent border-l-ember" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
