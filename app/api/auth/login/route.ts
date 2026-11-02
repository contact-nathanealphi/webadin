// POST /api/auth/login - verifikasi kredensial admin, set cookie sesi
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { fail, failValidation, withError } from "@/lib/http";
import { loginSchema } from "@/lib/validation";
import { verifyPassword } from "@/lib/auth";
import { signSession, SESSION_COOKIE, sessionCookieOptions } from "@/lib/session";
import { consumeAttempt, clearAttempts, ipKey } from "@/lib/rate-limit";

export const POST = withError(async (req: NextRequest) => {
  const body = await req.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) return failValidation(parsed.error);

  // Kunci sementara: maks 5 percobaan per 15 menit per IP
  const key = ipKey(req);
  const limit = consumeAttempt(key);
  if (!limit.ok) {
    const res = fail("Terlalu banyak percobaan. Coba lagi dalam beberapa menit.", 429);
    res.headers.set("Retry-After", String(limit.retryAfterSec));
    return res;
  }

  const { email, password } = parsed.data;
  const admin = await prisma.adminUser.findUnique({
    where: { email: email.toLowerCase() },
  });
  if (!admin || !(await verifyPassword(password, admin.passwordHash))) {
    // Pesan sengaja samar agar tidak membocorkan pengguna mana yang terdaftar
    return fail("Nama pengguna atau password salah", 401);
  }

  clearAttempts(key);
  const token = await signSession(admin.id, admin.email);
  const res = NextResponse.json({ success: true, data: { email: admin.email }, error: null });
  res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions);
  return res;
});

