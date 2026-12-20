import { NextResponse } from "next/server";
import { verifyToken } from "./lib/session";

export async function middleware(req) {
  if (!["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    const origin = req.headers.get("origin");
    const site = req.headers.get("sec-fetch-site");
    const expected = req.nextUrl.protocol + "//" + req.headers.get("host");
    if ((origin && origin !== expected) || (site && site !== "same-origin" && site !== "none")) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }
  }

  const path = req.nextUrl.pathname;
  if (path !== "/api/admin/login" && path !== "/api/admin/session") {
    const token = req.cookies.get("dws_admin")?.value;
    if (!token || !(await verifyToken(token))) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }
  const response = NextResponse.next();
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = { matcher: "/api/admin/:path*" };
