// Basic browser-side format check and upload digest. This does not verify an APK signature.
export async function inspectApk(file) {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  if (bytes[0] !== 0x50 || bytes[1] !== 0x4b || bytes[2] !== 3 || bytes[3] !== 4) {
    throw new Error("This file does not appear to be an APK archive.");
  }
  if (!globalThis.crypto?.subtle) throw new Error("Open the Vault over HTTPS to calculate a checksum.");
  const digest = await crypto.subtle.digest("SHA-256", buffer);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

// New upload filenames carry the original size and checksum without adding a database column.
export function apkDetails(link, storageUrl) {
  if (!link || !storageUrl) return null;
  try {
    const url = new URL(link);
    if (url.origin !== new URL(storageUrl).origin) return null;
    const parts = url.pathname.match(/^\/storage\/v1\/object\/public\/app-files\/[a-z0-9-]+-\d{13}-(\d{1,8})-([a-f0-9]{64})\.apk$/);
    if (!parts) return null;
    return { size: (Number(parts[1]) / 1048576).toFixed(2) + " MiB", sha256: parts[2] };
  } catch {
    return null;
  }
}
