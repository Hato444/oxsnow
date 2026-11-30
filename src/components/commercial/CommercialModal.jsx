"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Play, X } from "lucide-react";
import FollowStrip from "@/components/commercial/FollowStrip";

export default function CommercialModal({ item, onClose }) {
  const videoRef = useRef(null);
  const closeRef = useRef(null);
  const [ended, setEnded] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    function onKeyDown(event) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  const replay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    setEnded(false);
    video.currentTime = 0;
    const result = video.play();
    if (result?.catch) result.catch(() => {});
  }, []);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`${item.title} — commercial coverage`}
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={reduced ? undefined : { opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-[130] overflow-y-auto bg-black/85 px-4 py-6 backdrop-blur-md sm:px-8 sm:py-10"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 24, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reduced ? undefined : { opacity: 0, y: 12 }}
        transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto w-full max-w-5xl overflow-hidden rounded-2xl border border-white/15 bg-ink-2 shadow-[0_40px_120px_rgba(0,0,0,0.8)]"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 px-5 py-5 sm:px-7">
          <div className="min-w-0">
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.22em] text-ember">
              {item.category} · Free to watch
            </p>
            <h2 className="mt-2 text-xl font-bold tracking-tight text-metal sm:text-2xl">
              {item.title}
            </h2>
            {item.client && (
              <p className="mt-1 text-sm text-steel">Produced for {item.client}</p>
            )}
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close commercial coverage"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/15 text-silver-2 transition-colors hover:border-ember hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-ember"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="relative aspect-video overflow-hidden bg-black">
          <video
            ref={videoRef}
            src={item.videoUrl}
            poster={item.posterUrl || undefined}
            controls
            playsInline
            preload="metadata"
            onEnded={() => setEnded(true)}
            className="h-full w-full object-contain"
          />
          <AnimatePresence>
            {ended && (
              <motion.div
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={reduced ? undefined : { opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="absolute inset-0 flex items-center justify-center overflow-y-auto bg-gradient-to-b from-black/85 via-black/90 to-black p-5 sm:p-8"
              >
                <div className="w-full max-w-2xl text-center">
                  <p className="eyebrow justify-center">That&apos;s a wrap</p>
                  <h3 className="mt-3 text-2xl font-black tracking-tight text-metal sm:text-3xl">
                    Keep the studio in your feed.
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-steel">
                    New coverage, behind-the-scenes cuts and full sessions land on our socials first.
                  </p>
                  <div className="mx-auto mt-6 max-w-xl text-left">
                    <FollowStrip compact animate />
                  </div>
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <button type="button" onClick={replay} className="btn btn-primary">
                      <Play className="h-3.5 w-3.5" aria-hidden="true" /> Watch again
                    </button>
                    <Link href="/contact" onClick={onClose} className="btn btn-ghost">
                      Need coverage like this? Talk to us →
                    </Link>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="space-y-6 px-5 py-7 sm:px-7">
          <div>
            <p className="eyebrow">About this coverage</p>
            <p className="mt-3 text-sm leading-relaxed text-silver-2">
              {item.description || `${item.client ? `${item.client} — ` : ""}${item.category} coverage by Oxsnow Studio.`}
            </p>
            <p className="mt-3 text-xs uppercase tracking-[0.18em] text-ash">
              {[item.year, item.runtime].filter(Boolean).join(" · ")}
            </p>
          </div>
          <div className="h-px w-full bg-white/10" />
          <div>
            <h3 className="text-lg font-bold text-metal">Follow the work</h3>
            <p className="mt-2 text-sm leading-relaxed text-steel">
              Every cut, session and event we cover is posted first on our channels. Pick the one you use most.
            </p>
            <div className="mt-5">
              <FollowStrip compact />
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
