// Root /admin: lempar ke dashboard (proteksi sudah ditangani proxy.ts)
import { redirect } from "next/navigation";

export default function AdminIndex() {
  redirect("/admin/dashboard");
}
