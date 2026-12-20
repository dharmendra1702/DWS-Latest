import { NextResponse } from "next/server";
import { auth, unauthorized, bad, readJson, refreshSite } from "../../_util";
import { readRelease, releasePath } from "@/lib/release-storage";
import { validateRelease } from "@/lib/releases";

async function exists(db, id) {
  if (typeof id !== "string" || !/^[a-z0-9-]{1,64}$/i.test(id)) return false;
  const { data, error } = await db.from("applications").select("id").eq("id", id).maybeSingle();
  return !error && data?.id === id;
}

export async function GET(req) {
  const db = await auth();
  if (!db) return unauthorized();
  const id = req.nextUrl.searchParams.get("id");
  if (!await exists(db, id)) return bad("Application unavailable.", 404);
  try {
    return NextResponse.json(await readRelease(db, id));
  } catch {
    return bad("Could not read releases. Check the app-files bucket before publishing.", 503);
  }
}

export async function PUT(req) {
  const db = await auth();
  if (!db) return unauthorized();
  const body = await readJson(req);
  if (!await exists(db, body?.id)) return bad("Application unavailable.", 404);
  let json;
  try {
    json = JSON.stringify(validateRelease(body.details));
  } catch (err) {
    return bad(err.message);
  }
  if (Buffer.byteLength(json) > 500000) return bad("Release information is too large.");
  const { error } = await db.storage.from("app-files").upload(releasePath(body.id), json, {
    contentType: "application/json", cacheControl: "0", upsert: true,
  });
  if (error) return bad("Release publication failed. Check storage access.", 503);
  refreshSite();
  return NextResponse.json({ ok: true });
}
