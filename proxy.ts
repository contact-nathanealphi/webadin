// Proteksi semua rute /admin/* (halaman & API) tingkat edge.
// Di Next 16 konvensi ini bernama proxy.ts (pengganti middleware.ts).
import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, verifySession } from "./lib/session";

export default async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Halaman admin: belum login -> redirect ke beranda (bukan ke form login,
  // supaya path admin tidak terbongkar lewat penelusuran URL).
  if (pathname.startsWith("/admin")) {
    const session = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);
    if (pathname === "/admin/login") {
      // Sudah punya sesi valid tidak perlu melihat form login lagi
      if (session) return NextResponse.redirect(new URL("/admin/dashboard", req.url));
      return NextResponse.next();
    }
    if (!session) {
      return NextResponse.redirect(new URL("/", req.url));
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
