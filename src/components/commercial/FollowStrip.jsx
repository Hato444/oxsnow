"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { socials } from "@/lib/site";
import { SocialIcon, SOCIAL_GLOW } from "@/components/social/SocialIcons";

export default function FollowStrip({ compact = false, animate = false }) {
  const reduced = useReducedMotion();
  const reveal = animate && !reduced;
  const order = ["Facebook", "Instagram", "YouTube", "TikTok"];
  const ordered = [...socials].sort(
    (a, b) => order.indexOf(a.label) - order.indexOf(b.label)
  );

  return (
    <div
      className={`grid gap-3 ${
        compact ? "grid-cols-2 sm:grid-cols-4" : "sm:grid-cols-2 lg:grid-cols-4"
      }`}
    >
      {ordered.map((social, index) => (
        <motion.a
          key={social.label}
          href={social.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Follow Oxsnow Studio on ${social.label}`}
          style={{ "--social-glow": SOCIAL_GLOW[social.label] }}
          initial={reveal ? { opacity: 0, y: 12 } : false}
          animate={reveal ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.45, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }}
          className="group relative flex items-center gap-3 overflow-hidden rounded-xl border border-white/12 bg-ink-2/70 px-4 py-3.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[color:var(--social-glow)] hover:bg-ink-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{
              background: `radial-gradient(120% 100% at 0% 0%, ${SOCIAL_GLOW[social.label]}22, transparent 70%)`,
            }}
          />
          <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-white/10 bg-black/40">
            <SocialIcon label={social.label} id={compact ? "commercial-compact" : "commercial"} />
          </span>
          <span className="relative min-w-0 flex-1">
            <span className="block text-[0.58rem] font-semibold uppercase tracking-[0.18em] text-ash">
              Follow on
            </span>
            <span className="block truncate text-sm font-semibold text-silver-2 transition-colors group-hover:text-white">
              {social.label}
            </span>
          </span>
          <ArrowUpRight
            aria-hidden="true"
            className="relative h-4 w-4 shrink-0 text-ash transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[color:var(--social-glow)]"
          />
        </motion.a>
      ))}
    </div>
  );
}
