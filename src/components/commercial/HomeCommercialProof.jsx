"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import YouTubeCoverage from "@/components/commercial/YouTubeCoverage";
import { site } from "@/lib/site";

export default function HomeCommercialProof() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    let active = true;
    fetch("/api/commercial", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : { items: [] }))
      .then((data) => {
        if (active) setItems(Array.isArray(data.items) ? data.items : []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const clients = [...new Set(items.map((item) => item.client).filter(Boolean))];

  return (
    <section className="relative overflow-hidden border-y border-white/10 bg-[#0c0908]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_80%_20%,rgba(255,69,0,0.16),transparent_52%)]"
      />
      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-2 lg:gap-20">
        <Reveal>
          <p className="eyebrow flex items-center gap-3">
            <span className="rule-fire" />
            Commercial & Coverage
          </p>
          <h2 className="mt-6 max-w-xl text-4xl font-black leading-[1.04] tracking-tight text-metal sm:text-5xl lg:text-6xl">
            Your day.
            <br />
            <span className="text-fire">Our lens.</span>
          </h2>
          <p className="mt-6 max-w-lg text-base leading-relaxed text-silver-2">
            Weddings, brand films, live sessions and events. We cover the moments you want to
            relive — and make them look like they belong on the big screen.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/commercial" className="btn btn-primary">
              See the coverage reel <span aria-hidden="true">→</span>
            </Link>
            <Link href="/contact" className="btn btn-ghost">
              Book your coverage <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="mt-9 flex flex-wrap gap-2 text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-silver-2">
            <span className="rounded-full border border-white/10 px-4 py-2">Weddings</span>
            <span className="rounded-full border border-white/10 px-4 py-2">Brand films</span>
            <span className="rounded-full border border-white/10 px-4 py-2">Events & sessions</span>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="relative mx-auto max-w-[680px]">
            <YouTubeCoverage />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs leading-relaxed text-ash">
                Press play — every view counts on our YouTube channel.
              </p>
              <a
                href={site.coverageVideoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold uppercase tracking-[0.16em] text-silver-2 transition-colors hover:text-ember"
              >
                Open on YouTube ↗
              </a>
            </div>
          </div>
        </Reveal>
      </div>

      {clients.length > 0 && (
        <div className="relative overflow-hidden border-t border-white/10 py-4">
          <div className="flex w-max animate-marquee items-center gap-10 whitespace-nowrap">
            {Array.from({ length: 2 }).map((_, copy) => (
              <div key={copy} className="flex items-center gap-10">
                {clients.map((client) => (
                  <span key={client} className="text-xs font-semibold uppercase tracking-[0.28em] text-steel">
                    {client}
                    <span className="ml-10 h-1 w-1 rounded-full bg-ember" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
