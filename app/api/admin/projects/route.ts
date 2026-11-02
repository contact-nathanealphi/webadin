// /api/admin/projects - GET semua (termasuk draft) & POST buat baru
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { ok, failValidation } from "@/lib/http";
import { adminRoute } from "@/lib/admin";
import { projectCreateSchema } from "@/lib/validation";

export const GET = adminRoute(async () => {
  const projects = await prisma.project.findMany({
    orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
  });
  return ok(projects);
});

export const POST = adminRoute(async (req: NextRequest) => {
  const body = await req.json().catch(() => null);
  const parsed = projectCreateSchema.safeParse(body);
  if (!parsed.success) return failValidation(parsed.error);

  const project = await prisma.project.create({ data: parsed.data });
  return ok(project, 201);
});

