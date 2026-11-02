"use client";
// Sidebar admin: navigasi utama + tombol keluar. Ditutup di layar kecil
// menjadi bar atas sederhana agar tetap bisa dipakai.
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { api } from "@/lib/api-client";

const items = [
  { href: "/admin/dashboard", label: "Dashboard" },
  { href: "/admin/profile", label: "Profil" },
  { href: "/admin/projects", label: "Proyek" },
  { href: "/admin/skills", label: "Skill" },
  { href: "/admin/testimonials", label: "Testimoni" },
  { href: "/admin/certificates", label: "Sertifikat" },
  { href: "/admin/messages", label: "Pesan Masuk" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await api("/api/auth/logout", { method: "POST" }).catch(() => null);
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <aside className="flex w-56 shrink-0 flex-col border-r border-neutral-200 bg-white max-md:fixed max-md:inset-x-0 max-md:top-auto max-md:h-14 max-md:w-full max-md:flex-row max-md:items-center max-md:border-b max-md:border-r-0 max-md:px-2">
      <div className="px-5 py-5 font-display text-lg font-bold max-md:py-0 max-md:pr-4">
        <Link href="/admin/dashboard" className="whitespace-nowrap">
          <span className="text-[var(--accent)]">SPA</span> Admin
        </Link>
      </div>
      <nav className="flex flex-col gap-0.5 px-2 max-md:flex-row max-md:overflow-x-auto">
        {items.map((it) => {
          const active = pathname.startsWith(it.href);
          return (
            <Link
              key={it.href}
              href={it.href}
              className={`rounded-md px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                active
                  ? "bg-[var(--surface)] text-[var(--ink)]"
                  : "text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900"
              }`}
            >
              {it.label}
            </Link>
          );
        })}
      </nav>
      <button
        onClick={logout}
        className="mt-auto px-5 py-4 text-left text-sm text-neutral-500 hover:text-[var(--accent)] max-md:ml-auto max-md:px-3 max-md:py-0"
      >
        Keluar
      </button>
    </aside>
  );
}
