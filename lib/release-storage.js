import { getServiceClient } from "./supabase";
import { validateRelease } from "./releases";

export function releasePath(id) {
  if (!/^[a-z0-9-]{1,64}$/i.test(id || "")) throw new Error("Invalid application ID.");
  return "releases/" + id + ".json";
}

// Only public release information belongs in this bucket. Reading never creates files.
export async function readRelease(db, id) {
  const { data, error } = await db.storage.from("app-files").download(releasePath(id));
  if (error) {
    if (Number(error.statusCode || error.status) === 404 || error.error === "not_found") {
      return { versions: [], privacy: "", terms: "" };
    }
    throw error;
  }
  if (!data || data.size > 500000) throw new Error("Invalid release file.");
  return validateRelease(JSON.parse(await data.text()));
}

export async function publishedRelease(id) {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) return null;
  try {
    return await readRelease(getServiceClient(), id);
  } catch {
    return null;
  }
}
