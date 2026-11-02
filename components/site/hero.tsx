"use client";
// Hero 100vh: konten rata tengah vertikal, SVG struktur besar sebagai latar sisi
// kanan, foto berlapis di depannya (glow pink + grain), stat menyatu sebagai
// satu baris tipis di dasar hero. Maksimal tiga warna aktif: plum, pink, putih.

import Image from "next/image";
import { useEffect } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
  type Variants,
} from "framer-motion";
import BlueprintBackground from "@/components/site/blueprint-structure";
import { EASE } from "@/lib/motion";

// Semua field opsional: halaman tetap tampil walau baris profil belum ada
export type HeroProfile = {
  name?: string | null;
  tagline?: string | null;
  bio?: string | null;
  photoUrl?: string | null;
  cvFileUrl?: string | null;
  ipk?: number | null;
};

const mask: Variants = {
  hidden: { y: "110%" },
  visible: { y: "0%", transition: { duration: 0.7, ease: EASE } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};

const formatStat = (v: number, decimals: number) =>
  v.toLocaleString("id-ID", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

function MotionValueText({ mv, decimals }: { mv: MotionValue<number>; decimals: number }) {
  const text = useTransform(mv, (v) => formatStat(v, decimals));
  return <motion.span>{text}</motion.span>;
}

// Angka count-up; nilai langsung final saat prefers-reduced-motion
function CountUp({ value, decimals = 0 }: { value: number; decimals?: number }) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(0);

  useEffect(() => {
    if (reduce) {
      mv.set(value);
      return;
    }
    const controls = animate(mv, value, { duration: 1.4, ease: EASE, delay: 0.4 });
    return () => controls.stop();
  }, [mv, value, reduce]);

  return <MotionValueText mv={mv} decimals={decimals} />;
}

export default function Hero({
  profile,
  projectCount,
  certCount,
}: {
  profile: HeroProfile;
  projectCount: number;
  certCount: number;
}) {
  const nama = profile.name ?? "Sajida Patma Adinda";
  const stats: Array<{ label: string; value: number; decimals?: number }> = [
    { label: "IPK", value: profile.ipk ?? 0, decimals: 2 },
    { label: "Proyek", value: projectCount },
    { label: "Sertifikat", value: certCount },
  ];

  return (
    <section
      className="blueprint-grid relative isolate flex min-h-svh flex-col overflow-hidden text-white"
      style={{ background: "linear-gradient(135deg, var(--ink) 0%, var(--navy) 100%)" }}
    >
      {/* Latar struktur besar - hide di mobile (<768px) agar tidak terpotong */}
      <BlueprintBackground className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-[58%] opacity-60 md:block lg:opacity-100" />

      {/* Grain halus di atas background */}
      <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.05]">
        <filter id="hero-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#hero-grain)" />
      </svg>

      {/* Konten rata tengah vertikal; padding atas aman untuk navbar tetap */}
      <div className="mx-auto flex w-full max-w-6xl flex-1 items-center px-5 pt-28 pb-16 md:px-8 lg:pt-32">
        <div className="grid w-full items-center gap-6 md:gap-12 lg:grid-cols-[1fr_auto] lg:gap-16">
          {/* Kolom kiri: tipografi */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.08, delayChildren: 0.15 } } }}
          >
            <motion.p
              variants={mask}
              className="flex flex-wrap items-center gap-2 overflow-hidden font-data text-[11px] uppercase tracking-[0.3em] text-white/60"
            >
              <span
                aria-hidden
                className="inline-block h-2 w-2 rounded-full bg-[var(--accent)] animate-[blink_2s_ease-in-out_infinite] motion-reduce:animate-none"
              />
              Siap Berkontribusi & Terbuka untuk Kerja Sama
            </motion.p>
            <motion.h1
              variants={mask}
              className="mt-4 overflow-hidden font-display font-bold leading-[0.95] tracking-tight"
              style={{ fontSize: "clamp(2.25rem, 9vw, 6.5rem)" }}
            >
              {nama}
            </motion.h1>
            <motion.p variants={mask} className="mt-4 overflow-hidden text-lg font-semibold text-[var(--accent)] md:text-xl">
              {profile.tagline ??
                "Perencana Struktur, Drafter & Pengawas Lapangan"}
            </motion.p>
            <motion.p variants={rise} className="mt-6 max-w-[60ch] text-sm leading-7 text-white/75">
              {profile.bio ??
                "Setiap proyek yang baik dimulai dari perencanaan yang matang dan pengawasan yang konsisten. Saya Sajida, lulusan Teknik Sipil Universitas Mataram (IPK 3,65): teliti di gambar, disiplin di lapangan, rapi di laporan. Terbiasa memegang beberapa proyek paralel dan menjaga mutu tetap terkendali. Terbuka untuk posisi penuh waktu maupun kolaborasi proyek, mari berdiskusi."}
            </motion.p>
            <motion.div
              variants={rise}
              className="mt-8 flex flex-wrap gap-3"
            >
              <a
                href="#proyek"
                className="rounded-[2px] border border-[var(--accent)] px-6 py-3 text-[15px] font-bold text-white transition-colors hover:bg-[var(--accent)] hover:text-[var(--on-accent)]"
              >
                Lihat Proyek
              </a>
              {profile.cvFileUrl && (
                <a
                  href={profile.cvFileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-[2px] border border-white/50 px-6 py-3 text-[15px] font-bold text-white transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  Unduh CV
                </a>
              )}
            </motion.div>
          </motion.div>

          {/* Kolom kanan: glow + foto berlapis di depan struktur */}
          {profile.photoUrl && (
            <div className="relative mx-auto w-[70%] max-w-[260px] md:w-full md:max-w-[300px] lg:max-w-[340px]">
              {/* glow pink blur di belakang foto - contained, tidak keluar layar */}
              <span
                aria-hidden
                className="absolute inset-0 -z-0 rounded-full bg-[radial-gradient(circle,rgba(229,72,127,0.2)_0%,transparent_70%)] blur-2xl"
              />
              <motion.figure
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: EASE, delay: 0.35 }}
                className="relative z-10 bg-[var(--ink)]/30"
              >
                {/* dua corner marks dalam bingkai: kiri atas & kanan bawah - pink */}
                <span aria-hidden className="absolute left-1 top-1 h-5 w-5 border-l-2 border-t-2 border-[var(--accent)]" />
                <span aria-hidden className="absolute bottom-1 right-1 h-5 w-5 border-b-2 border-r-2 border-[var(--accent)]" />
                <div className="relative aspect-[3/4] w-full overflow-hidden border border-[var(--accent)]/60">
                  <Image
                    src={profile.photoUrl}
                    alt={`Foto ${nama}`}
                    fill
                    sizes="(min-width: 1024px) 340px, 80vw"
                    className="object-cover object-center"
                    priority
                  />
                </div>
                <figcaption className="flex items-baseline justify-between gap-3 px-1 pt-2 font-data text-[10px] uppercase tracking-[0.2em] text-white/60">
                  <span>{nama}</span>
                  <span>Skala 1:1</span>
                </figcaption>
              </motion.figure>
            </div>
          )}
        </div>
      </div>

      {/* Stat: satu baris horizontal tipis di dasar hero, tanpa kotak tebal */}
      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 pb-8 md:px-8">
        <motion.dl
          initial="hidden"
          animate="visible"
          variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.1, delayChildren: 0.5 } } }}
          className="grid grid-cols-3 border-t border-white/15 py-4 font-data"
        >
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              variants={{ hidden: { opacity: 0 }, visible: { opacity: 1, transition: { duration: 0.5, ease: EASE } } }}
              className={`px-4 text-center ${i > 0 ? "border-l border-white/15" : ""}`}
            >
              <dt className="text-[10px] uppercase tracking-[0.2em] text-white/50">{s.label}</dt>
              <dd className="mt-1 text-lg font-medium text-[var(--accent)]">
                <CountUp value={s.value} decimals={s.decimals} />
              </dd>
            </motion.div>
          ))}
        </motion.dl>
      </div>
    </section>
  );
}
