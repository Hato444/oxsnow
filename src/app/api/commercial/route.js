import { NextResponse } from "next/server";
import { listPublished } from "@/lib/commercial/data";

export async function GET() {
  try {
    return NextResponse.json(
      { ok: true, items: await listPublished() },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("[commercial] public read failed:", error);
    return NextResponse.json({ ok: false, error: "Could not load commercial work." }, { status: 500 });
  }
}
