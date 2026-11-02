"use client";
// Dashboard: angka ringkas yang bisa ditindaklanjuti dari halaman masing-masing.
import { useEffect, useState } from "react";
import Link from "next/link";
import { Card } from "@/components/admin/ui";
import { api } from "@/lib/api-client";

type Summary = {
  projects: number;
  published: number;
  unread: number;
  certificates: number;
  skills: number;
};

export default function DashboardPage() {
  const [data, setData] = useState<Summary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [projects, messages, certificates, skills] = await Promise.all([
          api<{ id: string; isPublished: boolean }[]>("/api/admin/projects"),
          api<{ unreadCount: number }>("/api/admin/messages"),
          api<unknown[]>("/api/admin/certificates"),
          api<unknown[]>("/api/admin/skills"),
        ]);
        setData({
          projects: projects.length,
          published: projects.filter((p) => p.isPublished).length,
          unread: messages.unreadCount,
          certificates: certificates.length,
          skills: skills.length,
        });
      } catch (e) {
        setError(e instanceof Error ? e.message : "Gagal memuat data");
      }
    })();
  }, []);

  if (error) {
    return <p className="text-sm text-red-600">{error}. Coba masuk ulang.</p>;
  }
  if (!data) {
    return <p className="text-sm text-neutral-500">Memuat ringkasan...</p>;
  }

  const tiles = [
    { label: "Proyek terbit", value: `${data.published} / ${data.projects}`, href: "/admin/projects" },
    { label: "Pesan belum dibaca", value: data.unread, href: "/admin/messages", highlight: data.unread > 0 },
    { label: "Sertifikat", value: data.certificates, href: "/admin/certificates" },
    { label: "Skill", value: data.skills, href: "/admin/skills" },
  ];

  return (
    <div>
      <h1 className="font-display text-2xl font-bold">Dashboard</h1>
      <p className="mt-1 text-sm text-neutral-500">Ringkasan konten portfolio.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map((t) => (
          <Link key={t.label} href={t.href}>
            <Card className="h-full transition-colors hover:border-[var(--accent)]">
              <p className="text-sm text-neutral-500">{t.label}</p>
              <p
                className={`mt-1 font-data text-3xl ${
                  t.highlight ? "text-[var(--accent)]" : "text-neutral-900"
                }`}
              >
                {t.value}
              </p>
            </Card>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <Card>
          <h2 className="text-sm font-semibold">Langkah cepat</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/admin/profile" className="text-[var(--accent)] underline">
                Lengkapi foto &amp; CV di halaman Profil
              </Link>
            </li>
            <li>
              <Link href="/admin/testimonials" className="text-[var(--accent)] underline">
                Ganti draf testimoni dengan kutipan asli
              </Link>
            </li>
            <li>
              <Link href="/admin/certificates" className="text-[var(--accent)] underline">
                Koreksi judul sertifikat PSIG yang masih ditandai
              </Link>
            </li>
          </ul>
        </Card>
        <Card className="md:col-span-2">
          <h2 className="text-sm font-semibold">Pengingat konten</h2>
          <p className="mt-3 text-sm leading-relaxed text-neutral-600">
            Data proyek dan skill terisi dari CV serta gambar kerja yang diberikan. Angka
            detail (level persen, tanggal terbit PSIG, narasi kendala tiap proyek) perlu
            dikonfirmasi ulang pemilik portfolio lewat menu di samping - semuanya bisa
            diedit tanpa menyentuh kode.
          </p>
        </Card>
      </div>
    </div>
  );
}
