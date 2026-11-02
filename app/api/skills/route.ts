// GET /api/skills - semua skill urut displayOrder
import { prisma } from "@/lib/prisma";
import { ok, withError } from "@/lib/http";

export const GET = withError(async () => {
  const skills = await prisma.skill.findMany({
    orderBy: [{ displayOrder: "asc" }, { level: "desc" }],
  });
  return ok(skills);
});

