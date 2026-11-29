"use client";

import { ECOCASH_MERCHANT_CODE, ecocashSteps } from "@/lib/payments/ecocash";

export default function EcoCashInstructions({ showCode = true }) {
  return (
    <div className="rounded-xl border border-ember/30 bg-ember/[0.06] p-4">
      <p className="text-[0.6rem] font-bold uppercase tracking-[0.24em] text-ember">
        Pay with EcoCash
      </p>
      <ol className="mt-3 space-y-2.5">
        {ecocashSteps().map((step, index) => (
          <li key={step} className="flex items-start gap-3 text-sm leading-snug text-silver-2">
            <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-ember/15 text-[0.6rem] font-bold text-ember">
              {index + 1}
            </span>
            <span>{step}</span>
          </li>
        ))}
      </ol>
      {showCode && (
        <p className="mt-3 rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-center text-sm font-bold tracking-wide text-metal">
          Merchant Code: <span className="text-ember">{ECOCASH_MERCHANT_CODE}</span>
        </p>
      )}
      <p className="mt-3 text-[0.72rem] leading-relaxed text-steel">
        Then come back here and enter the Transaction Reference + Amount from your SMS so we can
        confirm your payment.
      </p>
      <p className="mt-3 rounded-lg border border-ember/40 bg-ember/10 px-3 py-2 text-center text-[0.72rem] font-semibold leading-snug text-ember">
        Usually verified within 10–30 minutes while the studio is online.
      </p>
    </div>
  );
}
