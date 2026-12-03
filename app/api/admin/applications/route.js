import { NextResponse } from "next/server";
import { APP_PLATFORMS, APP_STATUSES } from "@/lib/content";
import { slugify } from "@/lib/data";
import {
  auth, unauthorized, bad, readJson, clip, clipOrNull, toInt, dbError, refreshSite,
} from "../_util";

const isUrl = (v) => /^https?:\/\/\S+$/i.test(v);

// Empty -> null. Otherwise it must be a full http(s) link.
function cleanUrl(v, label) {
  const s = clip(v, 1000);
  if (!s) return { value: null };
  if (!isUrl(s)) return { error: `${label} must start with https://` };
  return { value: s };
}

function cleanScreenshots(v) {
  const arr = Array.isArray(v) ? v : [];
  return arr
    .filter((x) => typeof x === "string")
    .map((x) => x.trim().slice(0, 1000))
    .filter(isUrl)
    .slice(0, 10);
}

// Builds a validated column set. `partial` = PATCH (only touch provided keys).
function build(body, partial) {
  const out = {};
  const has = (k) => body[k] !== undefined;

  if (!partial || has("name")) {
    const name = clip(body.name, 120);
    if (!name) return { error: "Application name is required" };
    out.name = name;
  }
  if (!partial || has("slug")) {
    const slug = slugify(clip(body.slug, 120) || out.name || "");
    if (!slug) return { error: "Could not make a page address from that name" };
    out.slug = slug;
  }
  if (has("tagline")) out.tagline = clipOrNull(body.tagline, 200);
  if (has("description")) out.description = clipOrNull(body.description, 6000);
  if (has("platform")) out.platform = APP_PLATFORMS.includes(body.platform) ? body.platform : APP_PLATFORMS[0];
  if (has("status")) out.status = APP_STATUSES.includes(body.status) ? body.status : APP_STATUSES[0];
  if (has("icon_url")) {
    const r = cleanUrl(body.icon_url, "Icon link");
    if (r.error) return { error: r.error };
    out.icon_url = r.value;
  }
  if (has("screenshots")) out.screenshots = cleanScreenshots(body.screenshots);
  if (has("tags")) out.tags = clipOrNull(body.tags, 300);
  for (const [key, label] of [
    ["apk_url", "APK link"],
    ["play_store_url", "Google Play link"],
    ["app_store_url", "App Store link"],
    ["website_url", "Website link"],
  ]) {
    if (has(key)) {
      const r = cleanUrl(body[key], label);
      if (r.error) return { error: r.error };
      out[key] = r.value;
    }
  }
  if (has("display_order")) out.display_order = toInt(body.display_order);
  if (has("active")) out.active = body.active === true;
  return { out };
}

const DUPLICATE = "Another application already uses that page address. Change the name or the address.";

export async function GET() {
  const supabase = await auth();
  if (!supabase) return unauthorized();
  const { data, error } = await supabase
    .from("applications").select("*").order("display_order").order("created_at");
  if (error) return dbError(error);
  return NextResponse.json(data ?? []);
}

export async function POST(req) {
  const supabase = await auth();
  if (!supabase) return unauthorized();
  const body = await readJson(req);
  if (!body) return bad("Invalid JSON body");
  const { out, error: verr } = build(body, false);
  if (verr) return bad(verr);

  const { data, error } = await supabase.from("applications").insert([out]).select().single();
  if (error) return error.code === "23505" ? bad(DUPLICATE, 409) : dbError(error);
  refreshSite();
  return NextResponse.json(data);
}

export async function PATCH(req) {
  const supabase = await auth();
  if (!supabase) return unauthorized();
  const body = await readJson(req);
  if (!body) return bad("Invalid JSON body");
  if (!body.id) return bad("id is required");
  const { out, error: verr } = build(body, true);
  if (verr) return bad(verr);
  if (Object.keys(out).length === 0) return bad("Nothing to update");

  const { data, error } = await supabase.from("applications").update(out).eq("id", body.id).select().single();
  if (error) return error.code === "23505" ? bad(DUPLICATE, 409) : dbError(error);
  refreshSite();
  return NextResponse.json(data);
}

export async function DELETE(req) {
  const supabase = await auth();
  if (!supabase) return unauthorized();
  const body = await readJson(req);
  if (!body?.id) return bad("id is required");
  const { error } = await supabase.from("applications").delete().eq("id", body.id);
  if (error) return dbError(error);
  refreshSite();
  return NextResponse.json({ ok: true });
}
