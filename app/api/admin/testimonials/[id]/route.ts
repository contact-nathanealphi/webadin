// /api/admin/testimonials/[id] - GET, PUT, DELETE
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { ok, fail, failValidation } from "@/lib/http";
import { adminRoute } from "@/lib/admin";
import { testimonialUpdateSchema } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };

export const GET = adminRoute<Ctx>(async (req, ctx) => {
  const { id } = await ctx.params;
  const item = await prisma.testimonial.findUnique({ where: { id } });
  if (!item) return fail("Testimoni tidak ditemukan", 404);
  return ok(item);
});

export const PUT = adminRoute<Ctx>(async (req, ctx) => {
  const { id } = await ctx.params;
  const body = await req.json().catch(() => null);
  const parsed = testimonialUpdateSchema.safeParse(body);
  if (!parsed.success) return failValidation(parsed.error);

  const exists = await prisma.testimonial.findUnique({ where: { id } });
  if (!exists) return fail("Testimoni tidak ditemukan", 404);
  const item = await prisma.testimonial.update({ where: { id }, data: parsed.data });
  return ok(item);
});

export const DELETE = adminRoute<Ctx>(async (req, ctx) => {
  const { id } = await ctx.params;
  const exists = await prisma.testimonial.findUnique({ where: { id } });
  if (!exists) return fail("Testimoni tidak ditemukan", 404);
  await prisma.testimonial.delete({ where: { id } });
  return ok({ deleted: id });
});
