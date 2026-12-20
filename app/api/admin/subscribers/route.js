import { NextResponse } from "next/server";
import { auth, bad, dbError, unauthorized } from "../_util";

export async function GET(req) {
  const db = await auth();
  if (!db) return unauthorized();
  const page = Number(req.nextUrl.searchParams.get("page") ?? 1);
  if (!Number.isSafeInteger(page) || page < 1 || page > 1000000) return bad("Invalid page");
  const limit = 25;
  const start = (page - 1) * limit;
  const { data, count, error } = await db.from("newsletter")
    .select("email, created_at", { count: "exact" })
    .order("created_at", { ascending: false }).order("id")
    .range(start, start + limit - 1);
  if (error) return dbError(error);
  return NextResponse.json({ items: data, total: count, pages: Math.ceil(count / limit) },
    { headers: { "Cache-Control": "private, no-store" } });
}
