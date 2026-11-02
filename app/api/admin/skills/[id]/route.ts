// /api/admin/skills/[id] - GET, PUT, DELETE
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { ok, fail, failValidation } from "@/lib/http";
import { adminRoute } from "@/lib/admin";
import { skillUpdateSchema } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };

export const GET = adminRoute<Ctx>(async (req, ctx) => {
  const { id } = await ctx.params;
  const skill = await prisma.skill.findUnique({ where: { id } });
  if (!skill) return fail("Skill tidak ditemukan", 404);
  return ok(skill);
});

export const PUT = adminRoute<Ctx>(async (req, ctx) => {
  const { id } = await ctx.params;
  const body = await req.json().catch(() => null);
  const parsed = skillUpdateSchema.safeParse(body);
  if (!parsed.success) return failValidation(parsed.error);

  const exists = await prisma.skill.findUnique({ where: { id } });
  if (!exists) return fail("Skill tidak ditemukan", 404);
  const skill = await prisma.skill.update({ where: { id }, data: parsed.data });
  return ok(skill);
});

export const DELETE = adminRoute<Ctx>(async (req, ctx) => {
  const { id } = await ctx.params;
  const exists = await prisma.skill.findUnique({ where: { id } });
  if (!exists) return fail("Skill tidak ditemukan", 404);
  await prisma.skill.delete({ where: { id } });
  return ok({ deleted: id });
});
