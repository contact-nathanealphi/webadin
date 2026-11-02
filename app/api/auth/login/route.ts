// POST /api/auth/login - verifikasi kredensial admin, set cookie sesi
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { fail, failValidation, withError } from "@/lib/http";
import { loginSchema } from "@/lib/validation";
import { verifyPassword } from "@/lib/auth";
import { signSession, SESSION_COOKIE, sessionCookieOptions } from "@/lib/session";

export const POST = withError(async (req: NextRequest) => {
  const body = await req.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) return failValidation(parsed.error);

  const { email, password } = parsed.data;
  const admin = await prisma.adminUser.findUnique({
    where: { email: email.toLowerCase() },
  });
  if (!admin || !(await verifyPassword(password, admin.passwordHash))) {
    // Pesan sengaja samar agar tidak membocorkan email mana yang terdaftar
    return fail("Email atau password salah", 401);
  }

  const token = await signSession(admin.id, admin.email);
  const res = NextResponse.json({ success: true, data: { email: admin.email }, error: null });
  res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions);
  return res;
});

