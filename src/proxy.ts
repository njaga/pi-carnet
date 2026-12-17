import { NextRequest, NextResponse } from "next/server";
import { getLegacyMove } from "@/lib/site-origin";

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  if (request.method !== "GET" && request.method !== "HEAD") return NextResponse.next();
  const host = request.headers.get("host")?.toLowerCase().split(":")[0] || request.nextUrl.hostname;
  const move = getLegacyMove(host, pathname, request.nextUrl.searchParams);
  if (!move) return NextResponse.next();
  if ("recovery" in move) {
    const response = NextResponse.next();
    response.headers.set("X-Robots-Tag", "noindex, follow");
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }
  const response = NextResponse.redirect(move.destination, move.status);
  if (move.status === 307) response.headers.set("Cache-Control", "no-store");
  return response;
}

export const config = { matcher: ["/", "/privacy", "/terms", "/sitemap.xml", "/settings"] };
