// Helper auth khusus runtime Node (API route & script), menggabungkan sesi + database
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { prisma } from "./prisma";
import { SESSION_COOKIE, verifySession } from "./session";

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// Validasi dari cookie request (untuk Route Handler)
export async function getAdminFromRequest(req: Request) {
  const cookieHeader = req.headers.get("cookie") ?? "";
  let token: string | null = null;
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    if (part.slice(0, idx).trim() === SESSION_COOKIE) {
      token = decodeURIComponent(part.slice(idx + 1).trim());
      break;
    }
  }
  const session = await verifySession(token);
  if (!session) return null;
  const admin = await prisma.adminUser.findUnique({ where: { id: session.sub } });
  return admin ? { id: admin.id, email: admin.email } : null;
}

// Versi untuk Server Component / Route Handler yang memakai cookies() dinamis
export async function getAdminFromCookies() {
  const store = await cookies();
  const session = await verifySession(store.get(SESSION_COOKIE)?.value);
  if (!session) return null;
  const admin = await prisma.adminUser.findUnique({ where: { id: session.sub } });
  return admin ? { id: admin.id, email: admin.email } : null;
}
