// GET /api/certificates - semua sertifikat, terbaru dulu
import { prisma } from "@/lib/prisma";
import { ok, withError } from "@/lib/http";

export const GET = withError(async () => {
  const certificates = await prisma.certificate.findMany({
    orderBy: [{ displayOrder: "asc" }, { issueDate: "desc" }],
  });
  return ok(certificates);
});

