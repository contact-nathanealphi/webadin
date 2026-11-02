// GET /api/projects/[id] - detail satu proyek terbit (studi kasus lengkap)
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { ok, fail, withError } from "@/lib/http";

export const GET = withError(
  async (req: NextRequest, ctx: { params: Promise<{ id: string }> }) => {
    const { id } = await ctx.params;
    const project = await prisma.project.findFirst({
      where: { id, isPublished: true },
    });
    if (!project) return fail("Proyek tidak ditemukan", 404);
    return ok(project);
  },
);

