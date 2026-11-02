// Rate limiter in-memory untuk percobaan login gagal (per kunci, mis. per IP).
// Cukup untuk deployment single-instance; bila multi-instance, pindahkan ke
// penyimpanan bersama (Redis/DB). Bucket kedaluwarsa dibersihkan secara malas.

type Bucket = { count: number; resetAt: number };

const WINDOW_MS = 15 * 60 * 1000; // 15 menit
const MAX_ATTEMPTS = 5;

const buckets = new Map<string, Bucket>();

// Bersihkan bucket lama bila memori mulai penuh (hindari pertumbuhan tanpa batas)
function sweep(now: number) {
  if (buckets.size < 1000) return;
  for (const [key, b] of buckets) {
    if (b.resetAt <= now) buckets.delete(key);
  }
}

/** Catat satu percobaan gagal untuk `key`. Return ok=false bila sudah terkunci. */
export function consumeAttempt(key: string): { ok: boolean; retryAfterSec: number } {
  const now = Date.now();
  sweep(now);
  const b = buckets.get(key);
  if (!b || b.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return { ok: true, retryAfterSec: 0 };
  }
  b.count += 1;
  if (b.count > MAX_ATTEMPTS) {
    return { ok: false, retryAfterSec: Math.ceil((b.resetAt - now) / 1000) };
  }
  return { ok: true, retryAfterSec: 0 };
}

/** Reset pembatas setelah login berhasil. */
export function clearAttempts(key: string) {
  buckets.delete(key);
}

/** Ambil IP penyerang dari header proxy; fallback alamat socket. */
export function ipKey(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  const ip = fwd ? fwd.split(",")[0].trim() : (req.headers.get("x-real-ip") ?? "unknown");
  return `login:${ip.toLowerCase()}`;
}
