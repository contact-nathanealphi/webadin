// /api/admin/profile - GET (semua data) & PUT (upsert singleton)
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { ok, failValidation } from "@/lib/http";
import { adminRoute } from "@/lib/admin";
import { profileSchema } from "@/lib/validation";

export const GET = adminRoute(async () => {
  const profile = await prisma.profile.findFirst();
  const [totalProjects, totalCertificates] = await Promise.all([
    prisma.project.count({ where: { isPublished: true } }),
    prisma.certificate.count(),
  ]);
  return ok({
    ...profile,
    totalProjects,
    totalCertificates,
  });
});

export const PUT = adminRoute(async (req: NextRequest) => {
  const body = await req.json().catch(() => null);
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) return failValidation(parsed.error);

  // Field total dihitung otomatis, bukan dari input user
  const data = { ...parsed.data, totalProjects: undefined, totalCertificates: undefined };

  const existing = await prisma.profile.findFirst();
  const profile = existing
    ? await prisma.profile.update({ where: { id: existing.id }, data })
    : await prisma.profile.create({ data });
  return ok(profile);
});

