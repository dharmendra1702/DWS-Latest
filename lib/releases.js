export const RELEASE_LIMIT = 20;
export const POLICY_LIMIT = 16000;
export const versionFields = [
  ["version", "Version", 40], ["build", "Build number", 40],
  ["minimum", "Minimum OS (e.g. Android 10)", 80], ["architecture", "Architecture", 80],
  ["url", "Release download (HTTPS)", 1000], ["notes", "Release notes", 3000],
];

function clean(value, max) {
  if (value == null) return "";
  if (typeof value !== "string" || value.length > max) throw new Error("Invalid or overlong release field.");
  return value.trim();
}

export function validateRelease(input) {
  if (!Array.isArray(input?.versions) || input.versions.length > RELEASE_LIMIT) throw new Error("Invalid release list.");
  const unique = new Set();
  const versions = input.versions.map((row) => {
    if (!row || !["Stable", "Beta"].includes(row.channel)) throw new Error("Select Stable or Beta.");
    const item = { channel: row.channel, date: clean(row.date, 10) };
    for (const [key, , max] of versionFields) item[key] = clean(row[key], max);
    const id = item.version + ":" + item.channel;
    if (!item.version || unique.has(id)) throw new Error("Enter a unique version for each release channel.");
    unique.add(id);
    if (item.date && (!/^\d{4}-\d{2}-\d{2}$/.test(item.date) || !Number.isFinite(Date.parse(item.date)) ||
        new Date(item.date).toISOString().slice(0, 10) !== item.date)) throw new Error("Check the release date.");
    if (item.url) {
      const parsed = new URL(item.url);
      if (parsed.protocol !== "https:" || parsed.username || parsed.password) throw new Error("Enter a public HTTPS download URL.");
    }
    return item;
  });
  return { versions, privacy: clean(input.privacy, POLICY_LIMIT), terms: clean(input.terms, POLICY_LIMIT) };
}
