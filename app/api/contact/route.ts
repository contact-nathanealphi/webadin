// POST /api/contact - simpan pesan ke DB + notifikasi email ke admin
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { ok, fail, failValidation, withError } from "@/lib/http";
import { contactSchema } from "@/lib/validation";
import { validateEmailAddress } from "@/lib/email-check";
import { hasActiveMailDomain } from "@/lib/email-mx";
import { notifyNewMessage } from "@/lib/email";

export const POST = withError(async (req: NextRequest) => {
  const body = await req.json().catch(() => null);
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) return failValidation(parsed.error);

  const emailErr = validateEmailAddress(parsed.data.senderEmail);
  if (emailErr) {
    return fail(emailErr, 422, [{ field: "senderEmail", message: emailErr }]);
  }

  const mxActive = await hasActiveMailDomain(parsed.data.senderEmail);
  if (!mxActive) {
    const mxErr = "Domain email tidak aktif atau tidak dapat menerima email";
    return fail(mxErr, 422, [{ field: "senderEmail", message: mxErr }]);
  }

  const msg = await prisma.contactMessage.create({ data: parsed.data });

  // Kegagalan email tidak boleh membuat pesan hilang dari database
  const emailed = await notifyNewMessage(parsed.data).catch(() => false);

  return ok({ id: msg.id, notified: emailed }, 201);
});

