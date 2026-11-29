import { NextResponse } from "next/server";
import { ensureSchema, query, withTransaction } from "@/lib/db";
import { verifySession } from "@/lib/auth";
import { DONATION_ID } from "@/lib/payments/ecocash";

// GET /api/admin — founder-only operational overview.
export async function GET() {
  if (!(await verifySession())) {
    return NextResponse.json({ ok: false, error: "Founder access required." }, { status: 401 });
  }

  try {
    await ensureSchema();

    const [orders, revenue, entitlements, customers, newsletter, academyApps, audit, passHolders, enquiries] =
      await Promise.all([
        query(
          `SELECT id, movie_id, amount_minor, currency, status, phone, provider, provider_ref, created_at, expires_at
           FROM orders ORDER BY created_at DESC LIMIT 100`
        ),
        query(
          `SELECT
             COUNT(*) FILTER (WHERE status = 'paid') AS paid_count,
             COALESCE(SUM(amount_minor) FILTER (WHERE status = 'paid'), 0) AS revenue_minor,
             COUNT(*) FILTER (WHERE status = 'pending') AS pending_count,
             COUNT(*) FILTER (WHERE status IN ('failed','cancelled')) AS failed_count,
             COUNT(*) FILTER (WHERE status = 'expired') AS expired_count,
             COUNT(*) AS total
           FROM orders`
        ),
        query(
          `SELECT movie_id, COUNT(*) AS holders FROM entitlements GROUP BY movie_id ORDER BY holders DESC`
        ),
        query("SELECT COUNT(*) AS total FROM customers"),
        query("SELECT email, created_at FROM newsletter ORDER BY created_at DESC LIMIT 200"),
        query(
          `SELECT id, name, email, phone, district, track, status, created_at
           FROM academy_applications ORDER BY created_at DESC LIMIT 100`
        ),
        query(
          `SELECT order_id, event, detail, created_at FROM payment_audit
           ORDER BY id DESC LIMIT 50`
        ),
        query(
          `SELECT COUNT(*) AS active FROM entitlements
           WHERE movie_id = '__cultural_pass__' AND paid_at > $1`,
          [Date.now() - 30 * 24 * 60 * 60 * 1000]
        ),
        query("SELECT id, service, name, email, phone, budget, timeline, details, created_at FROM service_enquiries ORDER BY created_at DESC LIMIT 100"),
      ]);

    return NextResponse.json({
      ok: true,
      orders: orders.rows,
      revenue: revenue.rows[0],
      entitlements: entitlements.rows,
      customers: customers.rows[0],
      newsletter: newsletter.rows,
      academy: academyApps.rows,
      audit: audit.rows,
      passHolders: passHolders.rows[0],
      serviceEnquiries: enquiries.rows,
    });
  } catch (err) {
    console.error("[admin] overview failed:", err);
    return NextResponse.json({ ok: false, error: "Could not load dashboard." }, { status: 500 });
  }
}

// POST /api/admin - founder-only payment verification.
// Manual EcoCash payments are reported by customers, then a staff member
// confirms the money arrived and grants the entitlement.
export async function POST(request) {
  if (!(await verifySession())) {
    return NextResponse.json({ ok: false, error: "Founder access required." }, { status: 401 });
  }
  const origin = request.headers.get("origin");
  if (!origin || origin !== request.nextUrl.origin) {
    return NextResponse.json({ ok: false, error: "Invalid request origin." }, { status: 403 });
  }
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
  const action = String(body?.action || "");
  const orderId = String(body?.orderId || "");
  if (!orderId || !["verify-order", "reject-order"].includes(action)) {
    return NextResponse.json({ ok: false, error: "Unknown action." }, { status: 400 });
  }

  try {
    await ensureSchema();
    const result = await withTransaction(async (client) => {
      const found = await client.query("SELECT * FROM orders WHERE id = $1 FOR UPDATE", [orderId]);
      if (found.rows.length === 0) {
        const err = new Error("Order not found.");
        err.status = 404;
        throw err;
      }
      const order = found.rows[0];
      const now = Date.now();

      if (action === "reject-order") {
        await client.query("UPDATE orders SET status = 'failed' WHERE id = $1 AND status <> 'paid'", [orderId]);
        await client.query(
          "INSERT INTO payment_audit (order_id, event, detail, created_at) VALUES ($1,$2,$3,$4)",
          [orderId, "staff_rejected", "", now]
        );
        return { status: "failed" };
      }

      if (order.status === "paid") return { status: "paid", already: true };

      await client.query("UPDATE orders SET status = 'paid' WHERE id = $1", [orderId]);
      if (order.movie_id !== DONATION_ID) {
        await client.query(
          "INSERT INTO entitlements (user_key, movie_id, order_id, paid_at) VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING",
          [order.user_key, order.movie_id, orderId, now]
        );
      }
      await client.query(
        "INSERT INTO payment_audit (order_id, event, detail, created_at) VALUES ($1,$2,$3,$4)",
        [orderId, "staff_verified", String(order.provider_ref || ""), now]
      );
      return { status: "paid", donation: order.movie_id === DONATION_ID };
    });
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    console.error("[admin] payment action failed:", err);
    return NextResponse.json(
      { ok: false, error: err.message || "Could not update order." },
      { status: err.status || 500 }
    );
  }
}
