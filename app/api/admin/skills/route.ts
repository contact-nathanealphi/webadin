// /api/admin/skills - GET semua & POST buat baru
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { ok, failValidation } from "@/lib/http";
import { adminRoute } from "@/lib/admin";
import { skillSchema } from "@/lib/validation";

export const GET = adminRoute(async () => {
  const skills = await prisma.skill.findMany({ orderBy: { displayOrder: "asc" } });
  return ok(skills);
});

export const POST = adminRoute(async (req: NextRequest) => {
  const body = await req.json().catch(() => null);
  const parsed = skillSchema.safeParse(body);
  if (!parsed.success) return failValidation(parsed.error);
  const skill = await prisma.skill.create({ data: parsed.data });
  return ok(skill, 201);
});

