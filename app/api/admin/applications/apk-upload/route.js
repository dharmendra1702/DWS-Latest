import { NextResponse } from "next/server";
import { auth, unauthorized, bad, readJson, clip } from "../../_util";

// Hands the Vault a one-time upload link so the browser can send an APK straight to
// Supabase Storage. (The site's own server cannot take large request bodies.)
const BUCKET = "app-files";
const MAX_MB = 50; // Supabase's default per-file limit

export async function POST(req) {
  const supabase = await auth();
  if (!supabase) return unauthorized();
  const body = await readJson(req);
  if (!body) return bad("Invalid JSON body");

  const name = clip(body.filename, 200);
  const size = Number(body.size);
  if (!/\.apk$/i.test(name)) return bad("Only .apk files can be uploaded here.");
  if (!Number.isSafeInteger(size) || size <= 0) return bad("Could not read the file size.");
  if (size > MAX_MB * 1024 * 1024) {
    return bad(`That file is ${(size / 1048576).toFixed(0)} MB. Direct upload allows up to ${MAX_MB} MB. For a bigger file, host it elsewhere and paste the link.`);
  }

  // Create the public bucket on first use; "already exists" is fine.
  const made = await supabase.storage.createBucket(BUCKET, { public: true, fileSizeLimit: MAX_MB * 1024 * 1024 });
  if (made.error && !/already exists|duplicate/i.test(made.error.message || "")) {
    console.error("APK bucket error:", made.error.message);
    return bad("Could not prepare file storage.", 500);
  }

  const safe = (clip(body.label, 60) || name.replace(/\.apk$/i, ""))
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "app";
  const digest = clip(body.sha256, 65);
  if (digest && !/^[0-9a-f]{64}$/.test(digest)) return bad("Invalid SHA-256 checksum.");
  const suffix = digest ? `-${size}-${digest}` : "";
  const path = `${safe}-${Date.now()}${suffix}.apk`;

  const { data, error } = await supabase.storage.from(BUCKET).createSignedUploadUrl(path);
  if (error || !data) {
    console.error("APK signed URL error:", error?.message);
    return bad("Could not start the upload.", 500);
  }
  const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(path);

  return NextResponse.json({ bucket: BUCKET, path, token: data.token, publicUrl: pub.publicUrl });
}
