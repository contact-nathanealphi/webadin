// /api/admin/projects/[id] - GET, PUT (ubah sebagian/seluruh), DELETE
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { ok, fail, failValidation } from "@/lib/http";
import { adminRoute } from "@/lib/admin";
import { projectUpdateSchema } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };

export const GET = adminRoute<Ctx>(async (req, ctx) => {
  const { id } = await ctx.params;
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) return fail("Proyek tidak ditemukan", 404);
  return ok(project);
});

export const PUT = adminRoute<Ctx>(async (req, ctx) => {
  const { id } = await ctx.params;
  const body = await req.json().catch(() => null);
  const parsed = projectUpdateSchema.safeParse(body);
  if (!parsed.success) return failValidation(parsed.error);

  const exists = await prisma.project.findUnique({ where: { id } });
  if (!exists) return fail("Proyek tidak ditemukan", 404);

  const project = await prisma.project.update({ where: { id }, data: parsed.data });
  return ok(project);
});

export const DELETE = adminRoute<Ctx>(async (req, ctx) => {
  const { id } = await ctx.params;
  const exists = await prisma.project.findUnique({ where: { id } });
  if (!exists) return fail("Proyek tidak ditemukan", 404);
  await prisma.project.delete({ where: { id } });
  return ok({ deleted: id });
});
