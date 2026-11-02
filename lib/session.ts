// Sesi admin berupa JWT di httpOnly cookie. File ini harus tetap "edge-safe":
// hanya memakai jose, tidak boleh mengimpor prisma/bcrypt (dipakai middleware).
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "webadin_admin_session";
const SESSION_MAX_AGE = 60 * 60 * 8; // 8 jam

function secretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET belum diisi di .env");
  return new TextEncoder().encode(secret);
}

export async function signSession(adminId: string, email: string): Promise<string> {
  return new SignJWT({ sub: adminId, email })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(secretKey());
}

// Mengembalikan payload sesi bila token valid, selain itu null
export async function verifySession(
  token: string | undefined | null,
): Promise<{ sub: string; email: string } | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey());
    if (typeof payload.sub === "string") {
      return { sub: payload.sub, email: String(payload.email ?? "") };
    }
    return null;
  } catch {
    return null;
  }
}

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: SESSION_MAX_AGE,
};
