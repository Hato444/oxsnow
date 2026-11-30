"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence } from "framer-motion";
import FilmsGrid from "@/components/FilmsGrid";
import Reveal from "@/components/Reveal";
import FollowStrip from "@/components/commercial/FollowStrip";
import CommercialModal from "@/components/commercial/CommercialModal";
import { CATEGORIES } from "@/lib/commercial/categories";

function toFilm(item) {
  return {
    title: item.title,
    type: item.category,
    year: item.year ? String(item.year) : "",
    runtime: item.runtime || "Free to watch",
    cover: item.posterUrl,
    src: item.videoUrl,
    teaser: item.videoUrl,
    logline:
      item.description ||
      `${item.client ? `${item.client} — ` : ""}${item.category} coverage by Oxsnow Studio.`,
    status: "Free to watch",
  };
}

export default function CommercialShowcase({ items = [], unavailable = false }) {
  const [active, setActive] = useState(null);

  function openItem(film) {
    const original = items.find((item) => item.title === film.title);
    setActive({
      ...film,
      client: original?.client || "",
      description: original?.description || "",
      videoUrl: film.src,
      posterUrl: film.cover,
    });
  }

  return (
    <section className="mx-auto w-full max-w-7xl px-5 pb-24 pt-36 sm:px-8">
      <Reveal>
        <p className="eyebrow flex items-center gap-3">
          <span className="rule-fire" />
          Commercial & Coverage
        </p>
        <h1 className="mt-5 text-4xl font-black tracking-tight text-metal sm:text-6xl">
          Work we&apos;ve covered.
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-steel">
          Brands, demonstrations, live sessions and events — the work we do behind the lens,
          free to watch. No account, no rental, just the coverage.
        </p>
        <div className="mt-7 inline-flex items-center gap-2 rounded-full border border-ember/40 bg-ember/10 px-4 py-2 text-[0.65rem] font-bold uppercase tracking-[0.18em] text-ember">
          <span className="h-1.5 w-1.5 rounded-full bg-ember" />
          Free to watch · No account needed
        </div>
      </Reveal>

      <div className="mt-12">
        {items.length > 0 ? (
          <FilmsGrid
            films={items.map(toFilm)}
            filters={["All", ...CATEGORIES]}
            onOpen={openItem}
            ctaLabel="Watch coverage →"
            showWatchlist={false}
            unoptimizedImages
          />
        ) : (
          <div className="card relative overflow-hidden p-8 sm:p-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(110%_90%_at_85%_0%,rgba(255,69,0,0.16),transparent_60%)]"
            />
            <div className="relative max-w-xl">
              <p className="eyebrow">Coverage reel</p>
              <h2 className="mt-3 text-2xl font-bold text-metal sm:text-3xl">
                {unavailable ? "The reel is briefly offline." : "The coverage reel is being cut."}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-steel">
                {unavailable
                  ? "Our catalogue could not be loaded right now. Please check back in a moment."
                  : "We are putting the latest brand films, sessions and events together. Follow the studio to see each new cut as it lands."}
              </p>
              <Link href="/contact" className="btn btn-primary mt-6">
                Need coverage? Talk to us →
              </Link>
            </div>
          </div>
        )}
      </div>

      <Reveal>
        <div className="mt-20 overflow-hidden rounded-2xl border border-white/15 bg-ink-2/70 p-6 sm:p-9 lg:p-10">
          <div className="grid gap-8 lg:grid-cols-[1fr_1.6fr] lg:items-center">
            <div>
              <p className="eyebrow">Stay close to the work</p>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-metal sm:text-3xl">
                Follow the studio.
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-steel">
                New coverage, behind-the-scenes cuts and full sessions land on our socials first.
                One tap takes you straight to the source.
              </p>
              <Link href="/contact" className="btn btn-ghost mt-6">
                Need coverage for your brand? →
              </Link>
            </div>
            <FollowStrip animate />
          </div>
        </div>
      </Reveal>

      <AnimatePresence>
        {active && <CommercialModal item={active} onClose={() => setActive(null)} />}
      </AnimatePresence>
    </section>
  );
}
