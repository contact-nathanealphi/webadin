"use client";
// Sidebar admin responsif: sidebar kiri penuh di desktop, bar atas + drawer menu nyaman di HP.
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  ExternalLink,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  User,
  Wrench,
  X,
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
  const [mobileOpen, setMobileOpen] = useState(false);

  async function logout() {
    await api("/api/auth/logout", { method: "POST" }).catch(() => null);
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-neutral-200 bg-white md:flex">
        <div className="px-5 py-5 font-display text-lg font-bold">
          <Link href="/admin/dashboard" className="whitespace-nowrap tracking-tight">
            <span className="text-[var(--accent)]">SPA</span>{" "}
            <span className="text-neutral-900">Admin</span>
          </Link>
        </div>
        <nav className="flex flex-col gap-1 px-3">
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
        <div className="mt-auto flex flex-col gap-1 border-t border-neutral-100 px-3 py-4">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-2 rounded-md px-3 py-2 text-xs font-medium text-neutral-500 transition-colors hover:bg-neutral-50 hover:text-neutral-900"
          >
            <ExternalLink size={14} aria-hidden />
            <span>Lihat Situs</span>
          </Link>
          <button
            onClick={logout}
            className="flex items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-medium text-neutral-500 transition-colors hover:bg-red-50 hover:text-red-600"
          >
            <LogOut size={15} aria-hidden />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* Mobile top bar + drawer */}
      <header className="fixed inset-x-0 top-0 z-30 flex h-14 items-center justify-between border-b border-neutral-200 bg-white px-4 md:hidden">
        <Link href="/admin/dashboard" className="font-display text-base font-bold tracking-tight">
          <span className="text-[var(--accent)]">SPA</span>{" "}
          <span className="text-neutral-900">Admin</span>
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1 rounded-md border border-neutral-200 px-2.5 py-1.5 text-xs font-medium text-neutral-600 hover:bg-neutral-50"
          >
            <ExternalLink size={13} aria-hidden />
            <span>Situs</span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Tutup menu admin" : "Buka menu admin"}
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-neutral-200 text-neutral-700 hover:bg-neutral-50"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="fixed inset-0 bg-black/35"
            onClick={() => setMobileOpen(false)}
            aria-hidden
          />
          <nav
            aria-label="Menu admin"
            className="fixed inset-y-0 right-0 z-50 flex w-64 flex-col border-l border-neutral-200 bg-white p-4 shadow-xl"
          >
            <div className="mb-3 flex items-center justify-between border-b border-neutral-100 pb-3">
              <span className="font-display text-base font-bold text-neutral-900">Menu Admin</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Tutup menu admin"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-100"
              >
                <X size={18} />
              </button>
            </div>
            <div className="flex flex-col gap-1">
              {items.map((it) => {
                const active = pathname.startsWith(it.href);
                const Icon = it.icon;
                return (
                  <Link
                    key={it.href}
                    href={it.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2.5 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? "bg-[var(--surface)] font-semibold text-[var(--accent-pressed)]"
                        : "text-neutral-700 hover:bg-neutral-50"
                    }`}
                  >
                    <Icon size={16} aria-hidden className={active ? "text-[var(--accent)]" : "text-neutral-400"} />
                    <span>{it.label}</span>
                  </Link>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                void logout();
              }}
              className="mt-auto flex items-center gap-2 rounded-md border border-red-100 bg-red-50/60 px-3 py-2.5 text-sm font-semibold text-red-600"
            >
              <LogOut size={15} aria-hidden />
              <span>Keluar</span>
            </button>
          </nav>
        </div>
      )}
    </>
  );
}
