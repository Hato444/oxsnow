"use client";

import { AnimatePresence, motion } from "framer-motion";

export default function ReportedBanner({ show, message }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: -90, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -90, opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none fixed inset-x-0 top-0 z-[140] px-3 pt-[max(0.5rem,env(safe-area-inset-top))]"
        >
          <div className="mx-auto max-w-2xl rounded-xl border border-ember/50 bg-[#1b0d07] px-4 py-3 text-center shadow-[0_12px_40px_rgba(0,0,0,0.65)]">
            <p className="text-sm font-bold text-ember">Payment reported</p>
            <p className="mt-1 text-[0.8rem] leading-snug text-silver-2">{message}</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
