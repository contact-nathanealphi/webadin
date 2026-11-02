// Format respons API konsisten: { success, data, error }
import { NextRequest, NextResponse, connection } from "next/server";
import { ZodError } from "zod";

export function ok<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data, error: null }, { status });
}

export function fail(message: string, status = 400, detail?: unknown) {
  return NextResponse.json(
    { success: false, data: null, error: { message, detail: detail ?? null } },
    { status },
  );
}

// Respons standar untuk kegagalan validasi Zod
export function failValidation(err: ZodError) {
  return fail(
    "Data tidak valid",
    422,
    err.issues.map((i) => ({ field: i.path.join("."), message: i.message })),
  );
}

// Pembungkus try/catch agar tiap route tidak perlu menulis ulang penanganan error.
// connection() memaksa rute API selalu dinamis (tidak ikut prerender saat build
// karena cacheComponents aktif). Error kendali-alir Next (punya digest, mis.
// bailout prerender) diteruskan ulang, tidak boleh diubah jadi respons 500.
type Handler<C> = (req: NextRequest, ctx: C) => Promise<Response>;

function isNextControlFlowError(e: unknown): boolean {
  return typeof e === "object" && e !== null && "digest" in e;
}

export function withError<C>(handler: Handler<C>): Handler<C> {
  return async (req, ctx) => {
    await connection();
    try {
      return await handler(req, ctx);
    } catch (e) {
      if (isNextControlFlowError(e)) throw e;
      console.error("[api-error]", e);
      return fail("Terjadi kesalahan pada server", 500);
    }
  };
}
