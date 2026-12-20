import { NextResponse } from "next/server";
import { auth, unauthorized } from "../_util";
import { summarizeVisits } from "../../../../lib/visits";

// Process a page at a time. Keep only the counts and IP sets for the current window.
async function* visitRows(db) {
  const size = 500;
  let total;
  for (let start = 0; ; ) {
    const { data, error, count } = await db.from("page_visits")
      .select("visitor_ip, visit_date, page_path, hit_count, user_agent", start ? {} : { count: "exact" })
      .order("id")
      .range(start, start + size - 1);
    if (error) throw error;
    if (start === 0) total = count;
    if (!data?.length) break;
    yield* data;
    start += data.length;
    if (total != null && start >= total) break;
  }
}

export async function GET() {
  const db = await auth();
  if (!db) return unauthorized();
  try {
    return NextResponse.json(await summarizeVisits(visitRows(db)));
  } catch (error) {
    console.error("Visitor data unavailable", error?.code);
    return NextResponse.json({ error: "Could not load visit statistics." }, { status: 500 });
  }
}
