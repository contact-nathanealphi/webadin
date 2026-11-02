// Guard berlapis dua: selain proteksi di proxy.ts, tiap rute admin
// memverifikasi sesi sendiri agar tetap aman bila matcher berubah.
import { NextRequest } from "next/server";
import { fail, withError } from "./http";
import { getAdminFromRequest } from "./auth";

type AdminHandler<C> = (
  req: NextRequest,
  ctx: C,
  admin: { id: string; email: string },
) => Promise<Response>;

export function adminRoute<C>(handler: AdminHandler<C>) {
  return withError(async (req: NextRequest, ctx: C) => {
    const admin = await getAdminFromRequest(req);
    if (!admin) return fail("Perlu login admin", 401);
    return handler(req, ctx, admin);
  });
}
