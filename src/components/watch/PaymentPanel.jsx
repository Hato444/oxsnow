"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Film, Ticket } from "lucide-react";
import EcoCashInstructions from "@/components/payments/EcoCashInstructions";
import ReportedBanner from "@/components/payments/ReportedBanner";
import { isValidEcocashReference } from "@/lib/payments/ecocash";
import {
  FILM_PRICE_INPUT,
  FILM_PRICE_LABEL_LONG,
  PASS_PRICE_INPUT,
} from "@/lib/vod/pricing";

const BUYER_KEY = "oxsnow-buyer-uid";

function getBuyerKey() {
  try {
    let key = localStorage.getItem(BUYER_KEY);
    if (!key) {
      key =
        (typeof crypto !== "undefined" && crypto.randomUUID && crypto.randomUUID()) ||
        `b-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      localStorage.setItem(BUYER_KEY, key);
    }
    return key;
  } catch {
    return "anonymous";
  }
}

const STATUS_COPY = {
  awaiting_authorisation: "Check your phone - approve the M-Pesa prompt and enter your PIN.",
  awaiting_confirmation:
    "Payment reported. We usually verify EcoCash within 10–30 minutes while the studio is online. Keep this tab open — it unlocks automatically once approved.",
  paid: "Payment confirmed. Your film is unlocked.",
  purchased: "You already own this film. It's unlocked.",
  failed: "Payment failed - you were not charged.",
  cancelled: "Payment cancelled. No charge was made.",
  expired: "This order expired. Start again when you're ready.",
};

const isTerminal = (s) => ["paid", "failed", "cancelled", "expired", "purchased"].includes(s);

const METHODS = [
  {
    id: "ecocash",
    name: "EcoCash",
    logo: "/brand/payments/ecocash.jpg",
    available: true,
    badgeBg: "#FFFFFF",
  },
  {
    id: "mpesa",
    name: "M-PESA",
    logo: "/brand/payments/mpesa.png",
    available: true,
    badgeBg: "#FFFFFF",
  },
];

export default function PaymentPanel({
  item,
  onClose,
  onUnlocked,
  movieId = null,
  priceLabel = FILM_PRICE_LABEL_LONG,
  passMode = false,
}) {
  const reduced = useReducedMotion();
  const [method, setMethod] = useState("ecocash");
  const [phone, setPhone] = useState("");
  const [ecophone, setEcophone] = useState("");
  const [reference, setReference] = useState("");
  const [amountPaid, setAmountPaid] = useState("");
  const [status, setStatus] = useState("");
  const [orderId, setOrderId] = useState("");
  const [error, setError] = useState("");
  const [simulated, setSimulated] = useState(false);
  const [simulatorEnabled, setSimulatorEnabled] = useState(false);
  const panelRef = useRef(null);
  const pollRef = useRef(null);
  const returnFocusRef = useRef(null);
  const unlockedRef = useRef(false);

  const titleId = movieId || item?.title || "";

  useEffect(() => {
    fetch("/api/vod/simulate").then((r) => r.json()).then((data) => setSimulatorEnabled(Boolean(data.enabled))).catch(() => {});
  }, []);

  async function simulate(outcome) {
    setError("");
    setStatus("busy");
    try {
      const response = await fetch("/api/vod/simulate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ movieId: titleId, outcome }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Test payment failed.");
      setOrderId(data.orderId);
      setSimulated(true);
      setStatus(data.status);
    } catch (err) { setStatus(""); setError(err.message); }
  }

  const reported = status === "awaiting_confirmation";
  const pending = status === "busy" || (method === "mpesa" && status === "awaiting_authorisation");
  const submitting = status === "busy";
  const success = status === "paid" || status === "purchased";

  useEffect(() => {
    returnFocusRef.current = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
      document.body.style.overflow = previousOverflow;
      returnFocusRef.current?.focus?.();
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (!submitting) onClose();
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [onClose, submitting]);

  const stopPolling = () => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  };

  const startPolling = (id) => {
    stopPolling();
    let attempts = 0;
    pollRef.current = setInterval(async () => {
      attempts += 1;
      if (attempts > 40) {
        stopPolling();
        setStatus("expired");
        return;
      }
      try {
        const r = await fetch(
          `/api/payments?orderId=${encodeURIComponent(id)}&userKey=${encodeURIComponent(getBuyerKey())}`
        );
        const data = await r.json();
        if (data.ok && data.status) {
          if (isTerminal(data.status)) stopPolling();
          setStatus(data.status);
        }
      } catch {
        /* transient network error - keep polling */
      }
    }, 2500);
  };

  const startManualPolling = (id) => {
    stopPolling();
    let attempts = 0;
    pollRef.current = setInterval(async () => {
      attempts += 1;
      if (attempts > 240) {
        stopPolling();
        return;
      }
      try {
        const r = await fetch(
          `/api/payments?orderId=${encodeURIComponent(id)}&userKey=${encodeURIComponent(getBuyerKey())}`
        );
        const data = await r.json();
        if (!data.ok || !data.status) return;
        if (data.status === "paid") {
          stopPolling();
          setStatus("paid");
          if (!unlockedRef.current) {
            unlockedRef.current = true;
            onUnlocked?.();
          }
          return;
        }
        if (["failed", "cancelled", "expired"].includes(data.status)) {
          stopPolling();
          setStatus(data.status);
        }
      } catch {
        /* transient network error - keep polling */
      }
    }, 15000);
  };

  const pay = async () => {
    setError("");

    if (method === "ecocash") {
      if (!isValidEcocashReference(reference)) {
        setError("Enter the EcoCash confirmation reference from your SMS.");
        return;
      }
      if (String(amountPaid).trim() === "") {
        setError("Enter the amount you paid.");
        return;
      }
      setStatus("busy");
      try {
        const r = await fetch("/api/payments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            method: "ecocash",
            movieId: titleId,
            userKey: getBuyerKey(),
            phone: ecophone,
            reference,
            amountPaid,
          }),
        });
        const data = await r.json();
        if (data.alreadyOwned) {
          setStatus("purchased");
          return;
        }
        if (data.ok && data.orderId) {
          setOrderId(data.orderId);
          setStatus(data.status || "awaiting_confirmation");
          if (data.status !== "paid" && data.status !== "purchased") {
            startManualPolling(data.orderId);
          }
          return;
        }
        setStatus("");
        setError(data.error || "Could not report payment.");
      } catch {
        setStatus("");
        setError("Network error - please try again.");
      }
      return;
    }

    if (!/^5\d{7}$/.test(phone.replace(/[\s-]/g, ""))) {
      setError("Enter a valid 8-digit M-Pesa number starting with 5.");
      return;
    }
    setStatus("busy");
    try {
      const r = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ method: "mpesa", movieId: titleId, userKey: getBuyerKey(), phone }),
      });
      const data = await r.json();
      if (data.alreadyOwned) {
        setStatus("purchased");
        return;
      }
      if (data.ok && data.orderId) {
        setOrderId(data.orderId);
        setSimulated(Boolean(data.simulated));
        setStatus(data.status || "awaiting_authorisation");
        startPolling(data.orderId);
        return;
      }
      setStatus("");
      setError(data.error || "Could not start payment.");
    } catch {
      setStatus("");
      setError("Network error - please try again.");
    }
  };

  const dur = reduced ? 0 : 0.22;
  const detailTransition = { duration: dur, ease: [0.22, 1, 0.36, 1] };

  const primaryLabel = pending
    ? status === "busy"
      ? "Submitting..."
      : "Waiting for approval..."
    : success
      ? "Watch film"
      : reported
        ? "Done"
        : method === "ecocash"
          ? "I've paid - submit reference"
          : status
            ? "Try again"
            : "Continue with M-PESA";

  const onPrimary = () => {
    if (success) {
      onUnlocked?.();
      onClose();
      return;
    }
    if (reported) {
      onClose();
      return;
    }
    pay();
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <motion.div
      className="fixed inset-0 z-[110] flex h-[100dvh] w-full items-center justify-center bg-[#101010] sm:h-auto sm:bg-black/85 sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: dur }}
    >
      <div className="absolute inset-0 bg-black/85 backdrop-blur-md" onClick={submitting ? undefined : onClose} />

      <ReportedBanner
        show={reported}
        message="We usually verify EcoCash within 10–30 minutes while the studio is online. Keep this tab open — your film unlocks automatically once approved."
      />

      <motion.div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="pay-title"
        onKeyDown={(event) => {
          if (event.key !== "Tab") return;
          const focusable = [...panelRef.current.querySelectorAll('button:not(:disabled), input:not(:disabled), [href], [tabindex]:not([tabindex="-1"])')];
          if (!focusable.length) { event.preventDefault(); return; }
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (event.shiftKey && (document.activeElement === first || document.activeElement === panelRef.current)) { event.preventDefault(); last.focus(); }
          else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
        }}
        initial={{ opacity: 0, y: reduced ? 0 : 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: reduced ? 0 : 12 }}
        transition={{ duration: reduced ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex h-full w-full min-w-0 flex-col overflow-hidden bg-[#101010] outline-none sm:h-auto sm:max-h-[min(90dvh,800px)] sm:max-w-[470px] sm:rounded-2xl sm:border sm:border-white/12 sm:shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)]"
      >
        {/* Header */}
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-white/8 px-5 pb-4 pt-[max(1rem,env(safe-area-inset-top))] sm:px-6 sm:pt-4">
          <div>
            <p className="text-[0.6rem] font-semibold uppercase tracking-[0.3em] text-ember">Pay / Unlock</p>
            <h2 id="pay-title" className="mt-1 text-lg font-bold text-metal">
              {passMode ? "Unlock the Cultural Pass" : "Unlock this film"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close payment"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/20 bg-black/50 text-silver transition-colors hover:border-ember hover:text-ember focus-visible:outline focus-visible:outline-2 focus-visible:outline-ember disabled:opacity-40"
          >
            x
          </button>
        </div>

        {/* Internal scroll area */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">
          {/* Order summary */}
          <div className="flex items-center gap-3.5 rounded-xl border border-white/8 bg-white/[0.025] p-3">
            {item?.poster ? (
              <img
                src={item.poster}
                alt=""
                className="h-16 w-11 shrink-0 rounded-md object-cover"
              />
            ) : (
              <div className="grid h-16 w-11 shrink-0 place-items-center rounded-md bg-gradient-to-b from-ember/30 to-white/5">
                {passMode ? <Ticket aria-hidden="true" size={22} strokeWidth={1.8} className="text-ember drop-shadow-[0_0_7px_rgba(255,69,0,0.5)]" /> : <Film aria-hidden="true" size={22} strokeWidth={1.8} className="text-ember drop-shadow-[0_0_7px_rgba(255,69,0,0.5)]" />}
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-silver-2">
                {passMode ? "Cultural Pass" : item?.title}
              </p>
              <p className="mt-0.5 text-[0.7rem] text-ash">
                {passMode
                  ? "30-day access to published VOD films"
                  : `${item?.meta ? `${item.meta} · ` : ""}Two viewing credits`}
              </p>
            </div>
          </div>

          {/* Payment methods */}
          <p className="mt-5 text-[0.6rem] font-semibold uppercase tracking-[0.3em] text-steel">
            Choose payment method
          </p>

          <div className="mt-2.5 grid grid-cols-2 gap-3" role="radiogroup" aria-label="Payment method">
            {METHODS.map((m) => {
              const active = method === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  aria-label={m.name}
                  onClick={() => !pending && !reported && setMethod(m.id)}
                  className={`group flex h-[84px] items-center gap-2.5 rounded-xl border px-3 text-left transition-[border-color,background-color] duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ember ${
                    active
                      ? "border-ember/80 bg-ember/8"
                      : "border-white/12 bg-white/[0.02] hover:border-white/30"
                  }`}
                >
                  <span
                    className="grid h-[64px] min-w-0 flex-1 place-items-center overflow-hidden rounded-md"
                    style={{ backgroundColor: m.badgeBg }}
                  >
                    <img
                      src={m.logo}
                      alt=""
                      className="h-full w-full object-contain"
                      draggable={false}
                    />
                  </span>
                  <span
                    aria-hidden="true"
                    className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border text-[0.55rem] transition-colors duration-200 ${
                      active ? "border-ember bg-ember text-black" : "border-white/25 text-transparent"
                    }`}
                  >
                    x
                  </span>
                </button>
              );
            })}
          </div>

          {/* Detail reveal - only after selection, never both at once */}
          <AnimatePresence initial={false} mode="wait">
            <motion.div
              key={method}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={detailTransition}
              className="overflow-hidden"
            >
              <div className="pt-4">
                {method === "mpesa" ? (
                  <>
                    <label
                      htmlFor="mp-phone"
                      className="block text-[0.6rem] font-semibold uppercase tracking-[0.24em] text-steel"
                    >
                      M-Pesa number
                    </label>
                    <input
                      id="mp-phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="5X XX XX XX"
                      disabled={pending}
                      aria-invalid={Boolean(error)}
                      className="mt-2 h-11 w-full rounded-full border border-white/15 bg-black/40 px-4 text-sm text-silver outline-none placeholder:text-ash focus:border-ember disabled:opacity-50"
                    />
                    <p className="mt-2 text-[0.72rem] leading-relaxed text-ash">
                      You&apos;ll get a prompt on this phone - approve it and enter your M-Pesa PIN to
                      complete the payment.
                    </p>
                    <p className="mt-2 text-[0.72rem] leading-relaxed text-ember/90">
                      M-Pesa is still being activated. EcoCash works right now.
                    </p>
                  </>
                ) : (
                  <div className="space-y-4">
                    <EcoCashInstructions />
                    <div>
                      <label htmlFor="ec-ref" className="block text-[0.6rem] font-semibold uppercase tracking-[0.24em] text-steel">
                        Transaction reference
                      </label>
                      <input
                        id="ec-ref"
                        type="text"
                        autoComplete="off"
                        value={reference}
                        onChange={(e) => setReference(e.target.value)}
                        placeholder="e.g. 1234ABCD5678"
                        disabled={pending || reported}
                        className="mt-2 h-11 w-full rounded-full border border-white/15 bg-black/40 px-4 text-sm text-silver outline-none placeholder:text-ash focus:border-ember disabled:opacity-50"
                      />
                      <p className="mt-2 text-[0.65rem] leading-relaxed text-steel">
                        Copy only the reference code from your EcoCash confirmation SMS —
                        not the whole message. Example format: 1234ABCD5678 (your real
                        code may look different).
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="ec-amount" className="block text-[0.6rem] font-semibold uppercase tracking-[0.24em] text-steel">
                          Amount paid (M)
                        </label>
                        <input
                          id="ec-amount"
                          type="number"
                          inputMode="decimal"
                          min="1"
                          step="0.01"
                          value={amountPaid}
                          onChange={(e) => setAmountPaid(e.target.value)}
                          placeholder={passMode ? PASS_PRICE_INPUT : FILM_PRICE_INPUT}
                          disabled={pending || reported}
                          className="mt-2 h-11 w-full rounded-full border border-white/15 bg-black/40 px-4 text-sm text-silver outline-none placeholder:text-ash focus:border-ember disabled:opacity-50"
                        />
                      </div>
                      <div>
                        <label htmlFor="ec-phone" className="block text-[0.6rem] font-semibold uppercase tracking-[0.24em] text-steel">
                          Phone (optional)
                        </label>
                        <input
                          id="ec-phone"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          value={ecophone}
                          onChange={(e) => setEcophone(e.target.value)}
                          placeholder="6X XXX XXX"
                          disabled={pending || reported}
                          className="mt-2 h-11 w-full rounded-full border border-white/15 bg-black/40 px-4 text-sm text-silver outline-none placeholder:text-ash focus:border-ember disabled:opacity-50"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Total */}
          <div className="mt-5 flex items-center justify-between rounded-xl border border-white/8 bg-white/[0.025] px-4 py-3">
            <span className="text-xs text-steel">
              {passMode ? "Total - 30-day pass" : "Total - fixed price, no conversion"}
            </span>
            <span className="text-sm font-bold text-metal">{priceLabel}</span>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-silver-2">
            {method === "ecocash"
              ? "EcoCash payments are verified by our team, usually within 10–30 minutes while the studio is online."
              : "M-Pesa live payments are awaiting provider activation."}
          </p>
          {simulatorEnabled && <div className="mt-4 rounded-xl border border-amber-400/30 p-4 text-sm text-silver-2"><p className="font-bold text-amber-200">Local test payments - no real money</p><div className="mt-3 flex flex-wrap gap-2"><button type="button" disabled={pending} onClick={() => simulate("success")} className="btn btn-ghost">Simulate success</button><button type="button" disabled={pending} onClick={() => simulate("failed")} className="btn btn-ghost">Simulate failure</button></div></div>}

          {error && (
            <p role="alert" className="mt-3 text-sm text-red-400">
              {error}
            </p>
          )}

          {/* Status */}
          <AnimatePresence initial={false}>
            {(STATUS_COPY[status] || simulated) && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={detailTransition}
                className="overflow-hidden"
              >
                <div
                  role="status"
                  className={`mt-4 rounded-xl border p-4 text-sm leading-relaxed ${
                    success
                      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                      : pending || reported
                        ? "border-ember/40 bg-ember/5 text-silver-2"
                        : "border-red-500/40 bg-red-500/10 text-red-300"
                  }`}
                >
                  {status === "paid" && passMode
                    ? "Payment confirmed. The Cultural Pass is active - everything is unlocked."
                    : STATUS_COPY[status]}
                  {simulated && (
                    <span className="mt-1 block text-[0.65rem] font-bold uppercase tracking-[0.2em] text-amber-400">
                      Test mode - simulated payment, no real money
                    </span>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {orderId && (
            <p className="mt-3 break-all text-[0.65rem] text-ash">Order: {orderId}</p>
          )}
        </div>

        {/* Primary action */}
        <div className="shrink-0 border-t border-white/8 px-5 pb-[max(1.1rem,env(safe-area-inset-bottom))] pt-4 sm:px-6">
          <button
            type="button"
            onClick={onPrimary}
            disabled={pending}
            className="btn btn-primary w-full disabled:cursor-not-allowed disabled:opacity-55"
          >
            {primaryLabel}
          </button>
        </div>
      </motion.div>
    </motion.div>,
    document.body
  );
}
