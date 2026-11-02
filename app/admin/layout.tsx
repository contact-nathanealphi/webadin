// Layout root rute /admin: menandai SEMUA halaman admin (login + panel) agar
// tidak di-indeks dan tidak diikuti crawler. Tidak ada robots.txt/sitemap yang
// memuat path admin, dan tidak ditulis Disallow agar path tidak terbongkar.
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Portfolio",
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
