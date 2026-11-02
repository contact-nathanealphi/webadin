// /api/admin/testimonials - GET semua & POST buat baru
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { ok, failValidation } from "@/lib/http";
import { adminRoute } from "@/lib/admin";
import { testimonialSchema } from "@/lib/validation";

export const GET = adminRoute(async () => {
  const items = await prisma.testimonial.findMany({ orderBy: { displayOrder: "asc" } });
  return ok(items);
});

export const POST = adminRoute(async (req: NextRequest) => {
  const body = await req.json().catch(() => null);
  const parsed = testimonialSchema.safeParse(body);
  if (!parsed.success) return failValidation(parsed.error);
  const item = await prisma.testimonial.create({ data: parsed.data });
  return ok(item, 201);
});

