// Manual EcoCash merchant flow (Lesotho).
//
// The studio has an EcoCash merchant code but no provider API yet. Customers
// pay by USSD, then report the transaction reference here. Staff verify the
// payment in the admin dashboard before access is granted. When the automatic
// API arrives, this manual flow stays as the fallback.

export const ECOCASH_MERCHANT_CODE = (
  process.env.NEXT_PUBLIC_ECOCASH_MERCHANT_CODE || "129091"
).trim();

export const DONATION_ID = "__donation__";

export function ecocashSteps() {
  return [
    "Dial *200#",
    "Select Pay Merchant",
    `Enter Merchant Code: ${ECOCASH_MERCHANT_CODE}`,
    "Enter the exact amount",
    "Enter your EcoCash PIN",
    "Keep the confirmation SMS",
  ];
}

export function normalizeEcocashPhone(value) {
  const raw = String(value || "").replace(/[\s-]/g, "");
  if (!raw) return "";
  const local = raw.startsWith("+266") ? raw.slice(4) : raw.replace(/^266/, "");
  return /^[56]\d{7}$/.test(local) ? local : "";
}

export function isValidEcocashReference(value) {
  const ref = String(value || "").trim();
  return ref.length >= 4 && ref.length <= 120 && /^[A-Za-z0-9._/-]+$/.test(ref);
}
