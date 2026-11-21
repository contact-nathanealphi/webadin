// Singleton PrismaClient agar tidak kelewat batas koneksi saat hot-reload dev
import { PrismaClient } from "@prisma/client";

/** Normalisasi parameter pool PgBouncer agar query paralel tidak kena timeout P2024. */
function resolveDatabaseUrl(rawUrl: string | undefined): string | undefined {
  if (!rawUrl) return undefined;
  try {
    const url = new URL(rawUrl);
    if (url.searchParams.get("pgbouncer") === "true") {
      const rawLimit = url.searchParams.get("connection_limit");
      if (rawLimit !== null) {
        const limit = Number(rawLimit);
        if (Number.isFinite(limit) && limit > 0 && limit < 5) {
          url.searchParams.set("connection_limit", "5");
        }
      }
      if (!url.searchParams.has("pool_timeout")) {
        url.searchParams.set("pool_timeout", "20");
      }
    }
    return url.toString();
  } catch {
    return rawUrl;
  }
}

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
const datasourceUrl = resolveDatabaseUrl(process.env.DATABASE_URL);

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient(datasourceUrl ? { datasourceUrl } : undefined);

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
