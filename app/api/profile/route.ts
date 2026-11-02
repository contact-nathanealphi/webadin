// GET /api/profile - data profil singleton + total terhitung otomatis
import { prisma } from "@/lib/prisma";
import { ok, fail, withError } from "@/lib/http";

export const GET = withError(async () => {
  const profile = await prisma.profile.findFirst();
  if (!profile) return fail("Profil belum tersedia", 404);

  const [totalProjects, totalCertificates] = await Promise.all([
    prisma.project.count({ where: { isPublished: true } }),
    prisma.certificate.count(),
  ]);

  return ok({ ...profile, totalProjects, totalCertificates });
});

