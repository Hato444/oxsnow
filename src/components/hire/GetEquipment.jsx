"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Check, Copy, Mail, MessageCircle, X } from "lucide-react";
import { socials } from "@/lib/site";
import { AUDIENCES, buildHireEnquiry } from "@/lib/hire/enquiry";
import { SocialIcon, SOCIAL_GLOW } from "@/components/social/SocialIcons";

const ORDER = ["Facebook", "Instagram", "YouTube", "TikTok"];

export default function GetEquipment({ item, className = "" }) {
  const [open, setOpen] = useState(false);
  const [audience, setAudience] = useState("");
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState(false);
  const closeRef = useRef(null);
  const reduced = useReducedMotion();
  const enquiry = buildHireEnquiry({ itemName: item.name, audience, note });
  const ordered = [...socials].sort(
    (a, b) => ORDER.indexOf(a.label) - ORDER.indexOf(b.label)
  );

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    function onKeyDown(event) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(enquiry.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`rounded-full border border-ember/50 bg-ember/10 px-5 py-2 text-[0.65rem] font-bold uppercase tracking-[0.14em] text-ember transition-colors hover:bg-ember/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember ${className}`}
      >
        Get <span aria-hidden="true">→</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`Get ${item.name}`}
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduced ? undefined : { opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[130] overflow-y-auto bg-black/85 px-4 py-6 backdrop-blur-md sm:px-8 sm:py-10"
            onClick={(event) => {
              if (event.target === event.currentTarget) setOpen(false);
            }}
          >
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 24, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduced ? undefined : { opacity: 0, y: 12 }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-white/15 bg-ink-2 shadow-[0_40px_120px_rgba(0,0,0,0.8)]"
            >
              <div className="flex items-start justify-between gap-4 border-b border-white/10 px-5 py-5 sm:px-7">
                <div>
                  <p className="eyebrow">Equipment hire · Enquiry</p>
                  <h2 className="mt-2 text-xl font-bold text-metal sm:text-2xl">
                    Get the {item.name}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-ash">
                    Price, deposit and availability are confirmed by the studio.
                  </p>
                </div>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close enquiry"
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/15 text-silver-2 transition-colors hover:border-ember hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-ember"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="space-y-7 px-5 py-7 sm:px-7">
                <fieldset>
                  <legend className="text-xs font-bold uppercase tracking-[0.18em] text-silver-2">
                    1 · Which describes you?
                  </legend>
                  <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                    {AUDIENCES.map((entry) => {
                      const active = audience === entry.id;
                      return (
                        <button
                          key={entry.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setAudience(entry.id)}
                          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors ${
                            active
                              ? "border-ember bg-ember/10 text-white"
                              : "border-white/12 text-steel hover:border-white/30 hover:text-silver"
                          }`}
                        >
                          {entry.label}
                          {active && <Check className="h-4 w-4 shrink-0 text-ember" aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-silver-2">
                    2 · Your message is ready
                  </p>
                  <div className={`mt-4 rounded-xl border p-4 transition-opacity ${audience ? "border-white/15 bg-ink opacity-100" : "border-white/10 bg-ink/50 opacity-50"}`}>
                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-silver-2">
                      {enquiry.text}
                    </p>
                  </div>
                  <label className="mt-4 block text-xs text-ash">
                    Add anything else (optional)
                    <textarea
                      rows={2}
                      value={note}
                      onChange={(event) => setNote(event.target.value)}
                      placeholder="Your shoot dates, location, or what you're filming…"
                      className="mt-2 w-full rounded-lg border border-white/15 bg-ink px-4 py-3 text-sm text-silver outline-none placeholder:text-ash focus:border-ember"
                    />
                  </label>
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-silver-2">
                    3 · Send it your way
                  </p>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <a
                      href={enquiry.whatsappUrl || undefined}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-disabled={!enquiry.whatsappUrl}
                      className="btn btn-primary flex items-center justify-center gap-2"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      WhatsApp the studio
                    </a>
                    <a href={enquiry.emailUrl} className="btn btn-ghost flex items-center justify-center gap-2">
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      Email the studio
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={copyMessage}
                    className="mt-3 flex items-center gap-2 text-xs font-semibold text-steel transition-colors hover:text-ember"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                    {copied ? "Message copied" : "Copy message"}
                  </button>
                  <div className="mt-5 border-t border-white/10 pt-5">
                    <p className="text-[0.7rem] leading-relaxed text-ash">
                      Or find us on socials and paste the message there.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {ordered.map((social) => (
                        <a
                          key={social.label}
                          href={social.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open Oxsnow Studio on ${social.label}`}
                          style={{ "--social-glow": SOCIAL_GLOW[social.label] }}
                          className="group inline-flex items-center gap-2 rounded-full border border-white/12 px-3 py-2 text-[0.65rem] font-semibold text-steel transition-colors hover:border-[color:var(--social-glow)] hover:text-white"
                        >
                          <SocialIcon label={social.label} id="hire-get" />
                          {social.label}
                          <ArrowUpRight className="h-3 w-3 text-ash" aria-hidden="true" />
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
