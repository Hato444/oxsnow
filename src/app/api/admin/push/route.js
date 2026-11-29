import { NextResponse } from "next/server";
import { ensureSchema, query } from "@/lib/db";
import { verifySession } from "@/lib/auth";
import { getVapidPublicKey, pushConfigured } from "@/lib/push";

export async function GET() {
  if (!(await verifySession())) {
    return NextResponse.json({ ok: false, error: "Founder access required." }, { status: 401 });
  }
  return NextResponse.json(
    { ok: true, configured: pushConfigured(), publicKey: getVapidPublicKey() },
    { headers: { "Cache-Control": "no-store" } }
  );
}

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

  const subscription = body?.subscription || {};
  const endpoint = String(subscription.endpoint || body?.endpoint || "").slice(0, 500);
  if (!endpoint) {
    return NextResponse.json({ ok: false, error: "Subscription endpoint required." }, { status: 400 });
  }

  try {
    await ensureSchema();

    if (body?.enabled === false) {
      await query("UPDATE push_subscriptions SET enabled = FALSE WHERE endpoint = $1", [endpoint]);
      return NextResponse.json({ ok: true, enabled: false });
    }

    const keys = subscription.keys || {};
    const p256dh = String(keys.p256dh || "");
    const auth = String(keys.auth || "");
    if (!p256dh || !auth) {
      return NextResponse.json({ ok: false, error: "Subscription keys required." }, { status: 400 });
    }
    const userAgent = String(request.headers.get("user-agent") || "").slice(0, 300);
    const label = String(body?.label || userAgent || "Admin device").slice(0, 200);
    await query(
      `INSERT INTO push_subscriptions (endpoint, p256dh, auth, user_agent, label, enabled, created_at)
       VALUES ($1,$2,$3,$4,$5,TRUE,$6)
       ON CONFLICT (endpoint) DO UPDATE SET
         p256dh = EXCLUDED.p256dh,
         auth = EXCLUDED.auth,
         user_agent = EXCLUDED.user_agent,
         label = EXCLUDED.label,
         enabled = TRUE`,
      [endpoint, p256dh, auth, userAgent, label, Date.now()]
    );
    return NextResponse.json({ ok: true, enabled: true });
  } catch (err) {
    console.error("[admin/push] failed:", err);
    return NextResponse.json({ ok: false, error: "Could not save notification settings." }, { status: 500 });
  }
}
