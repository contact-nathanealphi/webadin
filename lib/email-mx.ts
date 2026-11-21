// Server-only helper: verifikasi DNS MX record domain email agar domain fiktif/parkir ditolak.
import { resolveMx } from "node:dns/promises";

const DNS_TIMEOUT_MS = 2500;
const DEFINITIVE_MISSING_CODES = new Set(["ENOTFOUND", "ENODATA", "NXDOMAIN", "ESERVFAIL"]);

function isUsableMailExchange(exchange: string | undefined): boolean {
  const ex = (exchange ?? "").trim().toLowerCase();
  if (!ex || ex === "." || ex === "localhost" || ex === "0.0.0.0") return false;
  if (
    ex === "mail.b-io.co" ||
    ex.endsWith(".inbound-mx.net") ||
    ex.endsWith(".inbound-mx.org") ||
    ex.includes("sedoparking") ||
    ex.includes("hugedomains") ||
    ex.includes("bodis")
  ) {
    return false;
  }
  return true;
}

/**
 * Mengecek apakah domain pada email memiliki MX record aktif yang valid.
 * Mengembalikan `true` bila valid atau saat DNS timeout sementara (fail-open),
 * dan `false` bila DNS menyatakan domain/MX definitif tidak ditemukan atau hanya parkir/null MX.
 */
export async function hasActiveMailDomain(email: string): Promise<boolean> {
  const atIdx = email.lastIndexOf("@");
  if (atIdx < 1) return false;
  const domain = email.slice(atIdx + 1).trim().toLowerCase();
  if (!domain) return false;

  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const records = await Promise.race([
      resolveMx(domain),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("DNS_TIMEOUT")), DNS_TIMEOUT_MS);
      }),
    ]);
    return Array.isArray(records) && records.some((r) => isUsableMailExchange(r.exchange));
  } catch (err) {
    const code = (err as NodeJS.ErrnoException | undefined)?.code;
    if (code && DEFINITIVE_MISSING_CODES.has(code)) {
      return false;
    }
    // Timeout atau gangguan DNS sementara tidak memblokir pengguna valid.
    return true;
  } finally {
    if (timer) clearTimeout(timer);
  }
}
