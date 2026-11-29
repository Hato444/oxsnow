import { NextResponse, after } from "next/server";
import { ensureSchema, query } from "@/lib/db";
import { getCustomerSession } from "@/lib/auth";
import {
  CURRENCY,
  PRICE_MINOR,
  providerConfigured,
  simulateEnabled,
  createPayment,
  queryTransaction,
  isSimRef,
} from "@/lib/payments/mpesa";
import { CULTURAL_PASS_ID, streamUrlFor } from "@/lib/payments/catalog";
import {
  DONATION_ID,
  ECOCASH_MERCHANT_CODE,
  isValidEcocashReference,
  normalizeEcocashPhone,
} from "@/lib/payments/ecocash";
import { films } from "@/lib/site";
import { sendAdminPush } from "@/lib/push";

const ORDER_TTL_MS = 15 * 60 * 1000;
const MANUAL_ORDER_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const PASS_PRICE_MINOR = 10000; // M100.00 Cultural Pass (30 days)
const DONATION_MIN_MINOR = 100;
const DONATION_MAX_MINOR = 10000000; // M100,000.00 sanity cap
// M-Pesa stays closed until the provider API is verified. Manual EcoCash is
// open now because a human verifies each reported payment in the dashboard.
const MPESA_SALES_READY = false;

function audit(orderId, event, detail = "") {
  query(
    "INSERT INTO payment_audit (order_id, event, detail, created_at) VALUES ($1,$2,$3,$4)",
    [orderId, event, detail.slice(0, 300), Date.now()]
  ).catch(() => {});
}

function resolveMovie(movieId) {
  if (movieId === CULTURAL_PASS_ID) {
    return { title: CULTURAL_PASS_ID, displayName: "Cultural Pass", isPass: true };
  }
  const found = films.find(
    (f) => f.title === movieId || f.title.toLowerCase() === movieId.toLowerCase()
  );
  if (!found || !streamUrlFor(found.title)) return null;
  return { ...found, displayName: found.title, isPass: false };
}

async function alreadyOwned(userKey, movie) {
  const owned = await query(
    "SELECT order_id FROM entitlements WHERE user_key = $1 AND movie_id = $2",
    [userKey, movie.title]
  );
  if (owned.rows.length > 0) return true;
  if (movie.isPass) {
    const active = await query(
      `SELECT 1 FROM entitlements
       WHERE user_key = $1 AND movie_id = $2 AND paid_at > $3 LIMIT 1`,
      [userKey, CULTURAL_PASS_ID, Date.now() - 30 * 24 * 60 * 60 * 1000]
    );
    if (active.rows.length > 0) return true;
  }
  return false;
}

async function createManualEcocashOrder({ userKey, movie, amountMinor, phone, reference, isDonation }) {
  await ensureSchema();

  const duplicate = await query(
    "SELECT * FROM orders WHERE provider = 'ecocash' AND provider_ref = $1 AND movie_id = $2 LIMIT 1",
    [reference, movie.title]
  );
  if (duplicate.rows.length > 0) {
    return {
      ok: true,
      orderId: duplicate.rows[0].id,
      status: duplicate.rows[0].status,
      duplicate: true,
      merchantCode: ECOCASH_MERCHANT_CODE,
    };
  }

  if (!isDonation && (await alreadyOwned(userKey, movie))) {
    return { ok: true, status: "purchased", alreadyOwned: true };
  }

  const id = `ord_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const now = Date.now();
  await query(
    `INSERT INTO orders (id, movie_id, user_key, amount_minor, currency, status, phone, provider, provider_ref, created_at, expires_at)
     VALUES ($1,$2,$3,$4,$5,'awaiting_confirmation',$6,'ecocash',$7,$8,$9)`,
    [id, movie.title, userKey, amountMinor, CURRENCY, phone, reference, now, now + MANUAL_ORDER_TTL_MS]
  );
  audit(id, "ecocash_reported", `${reference} amount=${amountMinor}`);
  const amountLabel = `M${(amountMinor / 100).toFixed(2)}`;
  after(async () => {
    try {
      await sendAdminPush({
        title: "New EcoCash payment waiting",
        body: `${amountLabel} - ${movie.displayName} - verify it in Admin.`,
        orderId: id,
        url: "/admin",
      });
    } catch (err) {
      console.error("[push] admin notify failed:", err);
    }
  });
  return {
    ok: true,
    orderId: id,
    status: "awaiting_confirmation",
    manual: true,
    merchantCode: ECOCASH_MERCHANT_CODE,
  };
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const method = body.method === "ecocash" ? "ecocash" : "mpesa";

  if (method === "mpesa" && !MPESA_SALES_READY) {
    return NextResponse.json(
      {
        ok: false,
        error: "M-Pesa is not activated yet. Choose EcoCash to pay now.",
      },
      { status: 503 }
    );
  }

  const isDonation = method === "ecocash" && body.donation === true;
  const movieId = String(body.movieId || "");
  let userKey = String(body.userKey || "").slice(0, 80);
  const customerId = await getCustomerSession();
  if (customerId) userKey = customerId;
  if (!userKey) userKey = isDonation ? "donation" : "";

  const rawPhone = String(body.phone || "").replace(/[\s-]/g, "").slice(0, 20);
  let phone = "";
  if (method === "ecocash") {
    phone = normalizeEcocashPhone(rawPhone);
    if (rawPhone && !phone) {
      return NextResponse.json(
        { ok: false, error: "Enter a valid Lesotho number (8 digits starting with 5 or 6)." },
        { status: 400 }
      );
    }
  } else {
    const normalized = rawPhone.startsWith("+266") ? rawPhone.slice(4) : rawPhone.replace(/^266/, "");
    if (!/^5\d{7}$/.test(normalized)) {
      return NextResponse.json(
        { ok: false, error: "Enter a valid Lesotho M-Pesa number (8 digits starting with 5)." },
        { status: 400 }
      );
    }
    phone = normalized;
  }

  if (!userKey) {
    return NextResponse.json({ ok: false, error: "Device key required." }, { status: 400 });
  }

  let movie;
  let amountMinor;
  if (isDonation) {
    const amount = Number(body.amount);
    amountMinor = Math.round(amount * 100);
    if (
      !Number.isFinite(amountMinor) ||
      amountMinor < DONATION_MIN_MINOR ||
      amountMinor > DONATION_MAX_MINOR
    ) {
      return NextResponse.json(
        { ok: false, error: "Enter a valid donation amount." },
        { status: 400 }
      );
    }
    movie = { title: DONATION_ID, displayName: "Donation", isPass: false };
  } else {
    movie = resolveMovie(movieId);
    if (!movie) {
      return NextResponse.json(
        { ok: false, error: "This film isn't available for purchase yet." },
        { status: 400 }
      );
    }
    amountMinor = movie.isPass ? PASS_PRICE_MINOR : PRICE_MINOR;
  }

  if (method === "ecocash") {
    const reference = String(body.reference || "").trim().slice(0, 120);
    if (!isValidEcocashReference(reference)) {
      return NextResponse.json(
        { ok: false, error: "Enter the EcoCash confirmation reference from your SMS." },
        { status: 400 }
      );
    }
    if (!isDonation && String(body.amountPaid || "").trim() !== "") {
      const paidMinor = Math.round(Number(body.amountPaid) * 100);
      if (!Number.isFinite(paidMinor) || paidMinor !== amountMinor) {
        return NextResponse.json(
          { ok: false, error: `Amount must be exactly M${(amountMinor / 100).toFixed(2)}.` },
          { status: 400 }
        );
      }
    }
    try {
      const result = await createManualEcocashOrder({
        userKey,
        movie,
        amountMinor,
        phone,
        reference,
        isDonation,
      });
      return NextResponse.json(result);
    } catch (err) {
      console.error("[payments] ecocash report failed:", err);
      return NextResponse.json(
        { ok: false, error: "Could not save your payment report." },
        { status: 500 }
      );
    }
  }

  // ----- M-Pesa (automatic) -----
  try {
    await ensureSchema();

    if (await alreadyOwned(userKey, movie)) {
      return NextResponse.json({ ok: true, status: "purchased", alreadyOwned: true });
    }

    const existing = await query(
      `SELECT * FROM orders WHERE movie_id = $1 AND user_key = $2 AND status IN ('pending','awaiting_authorisation')
       AND expires_at > $3 ORDER BY created_at DESC LIMIT 1`,
      [movie.title, userKey, Date.now()]
    ).catch(() => null);

    let order;
    if (existing && existing.rows.length > 0) {
      order = existing.rows[0];
    } else {
      const id = `ord_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const now = Date.now();
      await query(
        `INSERT INTO orders (id, movie_id, user_key, amount_minor, currency, status, phone, provider, created_at, expires_at)
         VALUES ($1,$2,$3,$4,$5,'pending',$6,'mpesa',$7,$8)`,
        [id, movie.title, userKey, amountMinor, CURRENCY, phone, now, now + ORDER_TTL_MS]
      );
      const res = await query("SELECT * FROM orders WHERE id = $1", [id]);
      order = res.rows[0];
      audit(id, "order_created", `amount=${amountMinor} ${CURRENCY}`);
    }

    if (simulateEnabled()) {
      const providerRef = `SIM-${order.id.replace(/\D/g, "")}`;
      await query(
        "UPDATE orders SET status = 'awaiting_authorisation', provider_ref = $1 WHERE id = $2",
        [providerRef, order.id]
      );
      audit(order.id, "sim_initiated", providerRef);
      return NextResponse.json({
        ok: true,
        orderId: order.id,
        status: "awaiting_authorisation",
        simulated: true,
        amountMinor,
        currency: CURRENCY,
      });
    }

    if (!providerConfigured()) {
      audit(order.id, "config_missing");
      return NextResponse.json(
        {
          ok: false,
          error:
            "M-Pesa live payments aren't activated yet. Choose EcoCash to pay now.",
          orderId: order.id,
          configMissing: true,
        },
        { status: 503 }
      );
    }

    try {
      const result = await createPayment({ ...order, movie: movie.displayName }, phone);
      await query(
        "UPDATE orders SET status = 'awaiting_authorisation', provider_ref = $1 WHERE id = $2",
        [String(result?.reference || ""), order.id]
      );
      audit(order.id, "payment_initiated");
      return NextResponse.json({
        ok: true,
        orderId: order.id,
        status: "awaiting_authorisation",
        amountMinor,
        currency: CURRENCY,
      });
    } catch (err) {
      audit(order.id, "initiate_failed", err.code || "unknown");
      if (err.code === "SCHEMA_TODO") {
        return NextResponse.json(
          { ok: false, error: "Provider request schema pending portal access.", orderId: order.id },
          { status: 503 }
        );
      }
      throw err;
    }
  } catch (err) {
    console.error("[payments] create failed:", err);
    return NextResponse.json({ ok: false, error: "Could not create order." }, { status: 500 });
  }
}

export async function GET(request) {
  const orderId = request.nextUrl.searchParams.get("orderId") || "";
  let userKey = request.nextUrl.searchParams.get("userKey") || "";

  const customerId = await getCustomerSession();
  if (customerId) userKey = customerId;

  if (!orderId || !userKey) {
    return NextResponse.json({ ok: false, error: "Missing parameters." }, { status: 400 });
  }

  try {
    await ensureSchema();
    const res = await query("SELECT * FROM orders WHERE id = $1", [orderId]);
    if (res.rows.length === 0) {
      return NextResponse.json({ ok: false, error: "Order not found." }, { status: 404 });
    }
    const order = res.rows[0];
    if (order.user_key !== userKey) {
      return NextResponse.json({ ok: false, error: "Order not found." }, { status: 404 });
    }

    // Manual EcoCash orders wait for staff verification and never auto-expire.
    if (
      order.provider !== "ecocash" &&
      order.expires_at < Date.now() &&
      order.status !== "paid"
    ) {
      if (order.status !== "expired") {
        await query("UPDATE orders SET status = 'expired' WHERE id = $1 AND status != 'paid'", [orderId]);
        audit(orderId, "expired");
      }
      return NextResponse.json({ ok: true, status: "expired" });
    }

    if (
      MPESA_SALES_READY &&
      order.status === "awaiting_authorisation" &&
      simulateEnabled() &&
      isSimRef(order.provider_ref)
    ) {
      const simStatus = await queryTransaction(order.provider_ref);
      if (simStatus.status === "successful") {
        await query("UPDATE orders SET status = 'paid' WHERE id = $1", [orderId]);
        await query(
          "INSERT INTO entitlements (user_key, movie_id, order_id, paid_at) VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING",
          [userKey, order.movie_id, orderId, Date.now()]
        );
        audit(orderId, "sim_verified_paid");
        return NextResponse.json({ ok: true, status: "paid" });
      }
      if (simStatus.status === "failed" || simStatus.status === "cancelled") {
        await query("UPDATE orders SET status = $1 WHERE id = $2", [simStatus.status, orderId]);
        audit(orderId, `sim_${simStatus.status}`);
        return NextResponse.json({ ok: true, status: simStatus.status });
      }
    }

    if (order.status === "awaiting_authorisation" && providerConfigured()) {
      audit(orderId, "query_pending_schema");
    }

    return NextResponse.json({ ok: true, status: order.status });
  } catch (err) {
    console.error("[payments] status failed:", err);
    return NextResponse.json({ ok: false, error: "Status check failed." }, { status: 500 });
  }
}
