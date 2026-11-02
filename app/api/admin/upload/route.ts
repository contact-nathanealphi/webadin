// /api/admin/upload - POST multipart, field "file", balas URL tersimpan
import { NextRequest } from "next/server";
import { ok, fail } from "@/lib/http";
import { adminRoute } from "@/lib/admin";
import { saveUpload, UploadError } from "@/lib/upload";

export const POST = adminRoute(async (req: NextRequest) => {
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return fail("Field file tidak ditemukan di form", 422);

  try {
    const url = await saveUpload(file);
    return ok({ url, name: file.name }, 201);
  } catch (e) {
    if (e instanceof UploadError) return fail(e.message, 422);
    throw e;
  }
});

