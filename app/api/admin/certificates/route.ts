// /api/admin/certificates - GET semua & POST buat baru
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { ok, failValidation } from "@/lib/http";
import { adminRoute } from "@/lib/admin";
import { certificateSchema } from "@/lib/validation";

export const GET = adminRoute(async () => {
  const items = await prisma.certificate.findMany({
    orderBy: [{ displayOrder: "asc" }, { issueDate: "desc" }],
  });
  return ok(items);
});

export const POST = adminRoute(async (req: NextRequest) => {
  const body = await req.json().catch(() => null);
  const parsed = certificateSchema.safeParse(body);
  if (!parsed.success) return failValidation(parsed.error);
  const item = await prisma.certificate.create({ data: parsed.data });
  return ok(item, 201);
});

