import { NextResponse } from "next/server";
import { getServiceClient } from "../../../lib/supabase";
import { rateLimit, clientIp } from "../../../lib/ratelimit";
import { PUBLIC_ROOTS } from "@/lib/content";
import { isBot } from "../../../lib/bots";
import { getAdminSession } from "../../../lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    // Cap junk traffic: 60 page views per minute per visitor is plenty.
    if (!rateLimit(`visit:${clientIp(req)}`, { limit: 60, windowMs: 60 * 1000 })) {
      return NextResponse.json({ ok: true });
    }
    // Count genuine visitors only: no bots/scripts, no prefetches, no cross-site posts,
    // and never the owner while logged in to the Vault.
    const ua = req.headers.get("user-agent") || "";
    if (isBot(ua)) return NextResponse.json({ ok: true });
    const purpose = `${req.headers.get("purpose") || ""}${req.headers.get("sec-purpose") || ""}`;
    if (/prefetch|prerender/i.test(purpose)) return NextResponse.json({ ok: true });
    const origin = req.headers.get("origin");
    const host = req.headers.get("host");
    if (origin && host) {
      try { if (new URL(origin).host !== host) return NextResponse.json({ ok: true }); } catch { return NextResponse.json({ ok: true }); }
    }
    if (await getAdminSession()) return NextResponse.json({ ok: true });
    const supabase = getServiceClient();
    const body = await req.json();
    // Only store public paths. Never log queries, fragments or private link tokens.
    const page = typeof body?.page === "string" ? body.page.split(/[?#]/, 1)[0] : "";
    const parts = page.split("/");
    if (!page.startsWith("/") || page.length > 200 || !PUBLIC_ROOTS.includes(parts[1]) ||
        (parts.length > 2 && (!["work", "applications", "services", "blog"].includes(parts[1]) ||
          parts.length !== 3 || !/^[a-z0-9-]+$/.test(parts[2])))) {
      return NextResponse.json({ ok: true });
    }
    const ip = clientIp(req);
    const userAgent = (req.headers.get("user-agent") || "").slice(0, 300);
    const today = new Date().toISOString().split("T")[0];

    const { error: insertError } = await supabase
      .from("page_visits")
      .insert([
        {
          visitor_ip: ip,
          visit_date: today,
          page_path: page || "/",
          user_agent: userAgent,
          hit_count: 1,
        },
      ]);

    if (insertError) {
      if (insertError.code === "23505") {
        // Retry when another request incremented the same counter in between.
        for (let attempt = 0; attempt < 3; attempt++) {
          const { data: existing, error } = await supabase.from("page_visits")
            .select("id, hit_count").eq("visitor_ip", ip).eq("visit_date", today).eq("page_path", page).single();
          if (error) throw error;
          const result = await supabase.from("page_visits")
            .update({ hit_count: existing.hit_count + 1 })
            .eq("id", existing.id).eq("hit_count", existing.hit_count).select("id");
          if (result.error) throw result.error;
          if (result.data?.length) return NextResponse.json({ ok: true });
        }
        return NextResponse.json({ ok: false });
      } else {
        throw insertError;
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Visit tracking error", err?.code);
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}