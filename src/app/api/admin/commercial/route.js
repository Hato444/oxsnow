import { NextResponse } from "next/server";
import { verifySession } from "@/lib/auth";
import {
  CommercialError,
  deleteItem,
  listAll,
  reorderItems,
  saveItem,
  setPublished,
} from "@/lib/commercial/data";

function authFailure() {
  if (process.env.NODE_ENV === "production" && !process.env.AUTH_SECRET) {
    return NextResponse.json(
      { ok: false, error: "Staff authentication is not configured." },
      { status: 503 }
    );
  }
  return null;
}

export async function GET() {
  const unavailable = authFailure();
  if (unavailable) return unavailable;
  if (!(await verifySession())) {
    return NextResponse.json({ ok: false, error: "Unauthorized." }, { status: 401 });
  }
  try {
    return NextResponse.json(
      { ok: true, items: await listAll() },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("[admin/commercial] read failed:", error);
    return NextResponse.json({ ok: false, error: "Could not load commercial items." }, { status: 500 });
  }
}

export async function POST(request) {
  const unavailable = authFailure();
  if (unavailable) return unavailable;
  if (!(await verifySession())) {
    return NextResponse.json({ ok: false, error: "Unauthorized." }, { status: 401 });
  }
  const origin = request.headers.get("origin");
  if (!origin || origin !== request.nextUrl.origin) {
    return NextResponse.json({ ok: false, error: "Invalid request origin." }, { status: 403 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }

  try {
    const action = body?.action;
    let item = null;
    if (action === "save") item = await saveItem(body.item);
    else if (action === "publish") await setPublished(body.id, body.published === true);
    else if (action === "delete") await deleteItem(body.id);
    else if (action === "reorder") await reorderItems(body.ids);
    else return NextResponse.json({ ok: false, error: "Unknown action." }, { status: 400 });

    return NextResponse.json({ ok: true, item });
  } catch (error) {
    if (error instanceof CommercialError) {
      return NextResponse.json({ ok: false, error: error.message }, { status: error.status });
    }
    console.error("[admin/commercial] action failed:", error);
    return NextResponse.json({ ok: false, error: "Could not complete that action." }, { status: 500 });
  }
}
