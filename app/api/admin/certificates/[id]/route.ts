// /api/admin/certificates/[id] - GET, PUT, DELETE
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { ok, fail, failValidation } from "@/lib/http";
import { adminRoute } from "@/lib/admin";
import { certificateUpdateSchema } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };

export const GET = adminRoute<Ctx>(async (req, ctx) => {
  const { id } = await ctx.params;
  const item = await prisma.certificate.findUnique({ where: { id } });
  if (!item) return fail("Sertifikat tidak ditemukan", 404);
  return ok(item);
});

export const PUT = adminRoute<Ctx>(async (req, ctx) => {
  const { id } = await ctx.params;
  const body = await req.json().catch(() => null);
  const parsed = certificateUpdateSchema.safeParse(body);
  if (!parsed.success) return failValidation(parsed.error);

  const exists = await prisma.certificate.findUnique({ where: { id } });
  if (!exists) return fail("Sertifikat tidak ditemukan", 404);
  const item = await prisma.certificate.update({ where: { id }, data: parsed.data });
  return ok(item);
});

export const DELETE = adminRoute<Ctx>(async (req, ctx) => {
  const { id } = await ctx.params;
  const exists = await prisma.certificate.findUnique({ where: { id } });
  if (!exists) return fail("Sertifikat tidak ditemukan", 404);
  await prisma.certificate.delete({ where: { id } });
  return ok({ deleted: id });
});
