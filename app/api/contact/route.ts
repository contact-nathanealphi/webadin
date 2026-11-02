// POST /api/contact - simpan pesan ke DB + notifikasi email ke admin
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { ok, fail, failValidation, withError } from "@/lib/http";
import { contactSchema } from "@/lib/validation";
import { notifyNewMessage } from "@/lib/email";

export const POST = withError(async (req: NextRequest) => {
  const body = await req.json().catch(() => null);
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) return failValidation(parsed.error);

  const msg = await prisma.contactMessage.create({ data: parsed.data });

  // Kegagalan email tidak boleh membuat pesan hilang dari database
  const emailed = await notifyNewMessage(parsed.data).catch(() => false);

  return ok({ id: msg.id, notified: emailed }, 201);
});
