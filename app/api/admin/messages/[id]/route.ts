// /api/admin/messages/[id] - GET detail & PATCH tanda dibaca/belum
import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ok, fail, failValidation } from "@/lib/http";
import { adminRoute } from "@/lib/admin";

type Ctx = { params: Promise<{ id: string }> };

const patchSchema = z.object({ isRead: z.boolean() });

export const GET = adminRoute<Ctx>(async (req, ctx) => {
  const { id } = await ctx.params;
  const msg = await prisma.contactMessage.findUnique({ where: { id } });
  if (!msg) return fail("Pesan tidak ditemukan", 404);
  return ok(msg);
});

export const PATCH = adminRoute<Ctx>(async (req, ctx) => {
  const { id } = await ctx.params;
  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return failValidation(parsed.error);

  const exists = await prisma.contactMessage.findUnique({ where: { id } });
  if (!exists) return fail("Pesan tidak ditemukan", 404);
  const msg = await prisma.contactMessage.update({
    where: { id },
    data: { isRead: parsed.data.isRead },
  });
  return ok(msg);
});
