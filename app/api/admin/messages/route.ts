// /api/admin/messages?status=unread|read|all - daftar pesan kontak
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { ok, failValidation } from "@/lib/http";
import { adminRoute } from "@/lib/admin";
import { z } from "zod";

const querySchema = z.enum(["unread", "read", "all"]).default("all");

export const GET = adminRoute(async (req: NextRequest) => {
  const parsed = querySchema.safeParse(
    req.nextUrl.searchParams.get("status") ?? "all",
  );
  if (!parsed.success) return failValidation(parsed.error);

  const where =
    parsed.data === "unread"
      ? { isRead: false }
      : parsed.data === "read"
        ? { isRead: true }
        : {};

  const messages = await prisma.contactMessage.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });
  const unreadCount = await prisma.contactMessage.count({ where: { isRead: false } });
  return ok({ messages, unreadCount });
});

