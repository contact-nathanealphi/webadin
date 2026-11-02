// Proteksi semua rute /admin/* (halaman & API) tingkat edge.
// Di Next 16 konvensi ini bernama proxy.ts (pengganti middleware.ts).
import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, verifySession } from "./lib/session";

export default async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Halaman admin: belum login -> redirect ke form login
  if (pathname.startsWith("/admin")) {
    if (pathname === "/admin/login") return NextResponse.next();
    const session = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);
    if (!session) {
      const loginUrl = new URL("/admin/login", req.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // API admin: belum login -> 401 JSON (format respons konsisten)
  if (pathname.startsWith("/api/admin")) {
    const session = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);
    if (!session) {
      return NextResponse.json(
        { success: false, data: null, error: { message: "Perlu login admin" } },
        { status: 401 },
      );
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
