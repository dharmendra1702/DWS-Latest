import { isBot } from "./bots";

export async function summarizeVisits(rows, now = new Date()) {
  const days = new Map();
  for (let offset = 29; offset >= 0; offset--) {
    days.set(new Date(now.getTime() - offset * 86400000).toISOString().slice(0, 10), new Set());
  }
  const today = now.toISOString().slice(0, 10);
  const visitors = new Set();
  const pages = new Map();
  let totalHits = 0;

  for await (const row of rows) {
    const { visitor_ip: ip, visit_date: date, page_path: path } = row;
    if (!ip || ip === "unknown" || isBot(row.user_agent)) continue;
    const hits = Number(row.hit_count) || 1;
    totalHits += hits;
    if (!days.has(date)) continue;
    days.get(date).add(ip);
    visitors.add(ip);
    if (date === today) pages.set(path, (pages.get(path) || 0) + hits);
  }

  const daily = Array.from(days, ([date, ips]) => ({
    date,
    unique: ips.size,
    label: new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" }),
  }));
  return {
    totalHits, daily, last30Unique: visitors.size,
    todayUnique: daily[29].unique, yesterdayUnique: daily[28].unique,
    topPages: Array.from(pages, ([path, count]) => ({ path, count })).sort((a, b) => b.count - a.count).slice(0, 5),
  };
}
