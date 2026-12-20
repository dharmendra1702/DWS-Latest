import { NextResponse } from "next/server";
import { getServiceClient } from "../../../lib/supabase";
import { rateLimit, clientIp } from "../../../lib/ratelimit";

export async function POST(req) {
  try {
    if (!rateLimit(`news:${clientIp(req)}`, { limit: 5, windowMs: 10 * 60 * 1000 })) {
      return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429 });
    }
    const body = await req.json().catch(() => null);
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    if (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Invalid email" }, { status: 400 });
    }

    const supabase = getServiceClient();
    const { error } = await supabase.from("newsletter").upsert([{ email }], { onConflict: "email" });
    if (error) throw error;

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Newsletter subscription failed", err?.code || "unavailable");
    return NextResponse.json({ error: "Could not subscribe. Please try again." }, { status: 503 });
  }
}
