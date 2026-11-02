// Penyimpanan file: default disk lokal (public/uploads), otomatis pakai
// Supabase Storage bila variabel env SUPABASE_* dilengkapi.
import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

const MAX_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "application/pdf": ".pdf",
};

export class UploadError extends Error {}

// Nama file acak, hanya karakter aman agar tidak terjadi path traversal
function safeFileName(mime: string): string {
  const ext = ALLOWED_TYPES[mime] ?? ".bin";
  return `${Date.now()}-${randomUUID().slice(0, 8)}${ext}`;
}

export async function saveUpload(file: File): Promise<string> {
  if (file.size > MAX_SIZE) {
    throw new UploadError("Ukuran file melebihi 5 MB");
  }
  if (!ALLOWED_TYPES[file.type]) {
    throw new UploadError("Tipe file tidak diizinkan, hanya gambar (jpg/png/webp/gif) atau PDF");
  }

  const fileName = safeFileName(file.type);
  const buffer = Buffer.from(await file.arrayBuffer());

  const useSupabase =
    process.env.SUPABASE_URL &&
    process.env.SUPABASE_SERVICE_ROLE_KEY &&
    process.env.SUPABASE_STORAGE_BUCKET;

  if (useSupabase) {
    const url = `${process.env.SUPABASE_URL}/storage/v1/object/public/${process.env.SUPABASE_STORAGE_BUCKET}/${fileName}`;
    const res = await fetch(
      `${process.env.SUPABASE_URL}/storage/v1/object/${process.env.SUPABASE_STORAGE_BUCKET}/${fileName}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
          "content-type": file.type,
        },
        body: buffer,
      },
    );
    if (!res.ok) {
      throw new UploadError("Gagal mengunggah ke Supabase Storage: " + res.statusText);
    }
    return url;
  }

  // Fallback lokal: simpan di public/uploads agar langsung tersaji Next.js
  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadsDir, { recursive: true });
  await writeFile(path.join(uploadsDir, fileName), buffer);
  return `/uploads/${fileName}`;
}
