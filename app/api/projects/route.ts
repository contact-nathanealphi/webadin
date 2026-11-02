// GET /api/projects?category=STRUKTUR - hanya proyek terbit, urut displayOrder
import type { Prisma } from "@prisma/client";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { ok, failValidation, withError } from "@/lib/http";
import { categoryEnum } from "@/lib/validation";

export const GET = withError(async (req: NextRequest) => {
  const raw = req.nextUrl.searchParams.get("category");
  let where: Prisma.ProjectWhereInput = { isPublished: true };

  if (raw) {
    const parsed = categoryEnum.safeParse(raw);
    if (!parsed.success) return failValidation(parsed.error);
    where = { ...where, category: parsed.data };
  }

  const projects = await prisma.project.findMany({
    where,
    orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
  });
  return ok(projects);
});

