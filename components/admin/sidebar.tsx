"use client";
// Sidebar admin minimalis dengan ikon jelas + tombol lihat situs & keluar.
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  ExternalLink,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  LogOut,
  MessageSquareQuote,
  User,
  Wrench,
} from "lucide-react";
import { api } from "@/lib/api-client";

const items = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/profile", label: "Profil", icon: User },
  { href: "/admin/projects", label: "Proyek", icon: FolderKanban },
  { href: "/admin/skills", label: "Skill", icon: Wrench },
  { href: "/admin/testimonials", label: "Testimoni", icon: MessageSquareQuote },
  { href: "/admin/certificates", label: "Sertifikat", icon: Award },
  { href: "/admin/messages", label: "Pesan Masuk", icon: Inbox },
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
    <aside className="flex w-60 shrink-0 flex-col border-r border-neutral-200 bg-white max-md:fixed max-md:inset-x-0 max-md:top-0 max-md:z-30 max-md:h-14 max-md:w-full max-md:flex-row max-md:items-center max-md:border-b max-md:border-r-0 max-md:px-3">
      <div className="flex items-center justify-between px-5 py-5 font-display text-lg font-bold max-md:py-0 max-md:pl-1 max-md:pr-3">
        <Link href="/admin/dashboard" className="whitespace-nowrap tracking-tight">
          <span className="text-[var(--accent)]">SPA</span>{" "}
          <span className="text-neutral-900">Admin</span>
        </Link>
      </div>
      <nav className="flex flex-col gap-1 px-3 max-md:flex-row max-md:overflow-x-auto max-md:px-1">
        {items.map((it) => {
          const active = pathname.startsWith(it.href);
          const Icon = it.icon;
          return (
            <Link
              key={it.href}
              href={it.href}
              className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                active
                  ? "bg-[var(--surface)] font-semibold text-[var(--accent-pressed)]"
                  : "text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900"
              }`}
            >
              <Icon size={16} aria-hidden className={active ? "text-[var(--accent)]" : "text-neutral-400"} />
              <span>{it.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto flex flex-col gap-1 border-t border-neutral-100 px-3 py-4 max-md:ml-auto max-md:mt-0 max-md:flex-row max-md:border-t-0 max-md:px-1 max-md:py-0">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-2 rounded-md px-3 py-2 text-xs font-medium text-neutral-500 transition-colors hover:bg-neutral-50 hover:text-neutral-900 max-md:hidden"
        >
          <ExternalLink size={14} aria-hidden />
          <span>Lihat Situs</span>
        </Link>
        <button
          onClick={logout}
          className="flex items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-medium text-neutral-500 transition-colors hover:bg-red-50 hover:text-red-600 max-md:px-2.5 max-md:py-1.5 max-md:text-xs"
        >
          <LogOut size={15} aria-hidden />
          <span>Keluar</span>
        </button>
      </div>
    </aside>
  );
}
