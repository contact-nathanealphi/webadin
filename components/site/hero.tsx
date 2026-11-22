"use client";
// Hero 100vh: konten rata tengah vertikal, SVG struktur besar dengan parallax scroll,
// cursor spotlight & koordinat CAD live di desktop (MotionValue, zero re-render),
// foto berlapis di depannya dengan 4 tanda siku CAD, stat tipis di dasar hero.

import Image from "next/image";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
  type Variants,
} from "framer-motion";
import { ArrowDown, Download } from "lucide-react";
import BlueprintBackground from "@/components/site/blueprint-structure";
import type { BimMode } from "@/components/site/structure-3d";
import { EASE } from "@/lib/motion";
import { useLanguage } from "@/components/site/language-provider";

// Semua field opsional: halaman tetap tampil walau baris profil belum ada
export type HeroProfile = {
  name?: string | null;
  tagline?: string | null;
  bio?: string | null;
  photoUrl?: string | null;
  cvFileUrl?: string | null;
  cvFileUrlEn?: string | null;
  ipk?: number | null;
};

// three.js dimuat terpisah (client only); sebelum siap/tanpa WebGL tampil SVG blueprint 2D
const Structure3D = dynamic(() => import("@/components/site/structure-3d"), {
  ssr: false,
  loading: () => null,
});

const mask: Variants = {
  hidden: { y: "110%" },
  visible: { y: "0%", transition: { duration: 0.65, ease: EASE } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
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
    const controls = animate(mv, value, { duration: 1.35, ease: EASE, delay: 0.35 });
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
  const heroRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [bimMode, setBimMode] = useState<BimMode>("assembled");
  const [hudHovered, setHudHovered] = useState(false);

  // Parallax halus untuk latar struktur CAD saat scroll
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const bpY = useTransform(scrollYProgress, [0, 1], [0, 64]);

  // Cursor spotlight & koordinat CAD live (desktop mouse only, tanpa state re-render)
  const pointerX = useMotionValue(420);
  const pointerY = useMotionValue(260);
  const spotX = useSpring(pointerX, { stiffness: 180, damping: 28, mass: 0.5 });
  const spotY = useSpring(pointerY, { stiffness: 180, damping: 28, mass: 0.5 });
  const coordXText = useTransform(pointerX, (v) => String(Math.max(0, Math.round(v))).padStart(4, "0"));
  const coordYText = useTransform(pointerY, (v) => String(Math.max(0, Math.round(v))).padStart(4, "0"));

  function handlePointerMove(e: React.PointerEvent<HTMLElement>) {
    if (reduce || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    pointerX.set(e.clientX - rect.left);
    pointerY.set(e.clientY - rect.top);
  }

  const nama = profile.name ?? "Sajida Patma Adinda";
  const { lang, t, tDyn } = useLanguage();
  const activeCvUrl = lang === "en" && profile.cvFileUrlEn ? profile.cvFileUrlEn : profile.cvFileUrl;
  const stats: Array<{ label: string; value: number; decimals?: number }> = [
    { label: t.hero.statsGpa, value: profile.ipk ?? 0, decimals: 2 },
    { label: t.hero.statsProjects, value: projectCount },
    { label: t.hero.statsCerts, value: certCount },
  ];

  return (
    <section
      ref={heroRef}
      onPointerMove={handlePointerMove}
      className="blueprint-grid relative isolate flex min-h-svh flex-col overflow-hidden text-white"
      style={{ background: "linear-gradient(135deg, var(--ink) 0%, var(--navy) 100%)" }}
    >
      {/* Cursor blueprint spotlight - desktop mouse only, GPU translate3d */}
      {!reduce && (
        <motion.div
          aria-hidden
          style={{ x: spotX, y: spotY }}
          className="pointer-events-none absolute left-0 top-0 z-[2] hidden h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(229,72,127,0.16)_0%,transparent_65%)] blur-xl lg:block"
        />
      )}

      {/* Latar struktur 3D: di HP/tablet mengikuti viewport pertama agar langsung berada di belakang judul & bio */}
      <motion.div
        style={reduce ? undefined : { y: bpY }}
        className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[100svh] w-full opacity-90 lg:inset-0 lg:h-full lg:opacity-90"
      >
        <Structure3D className="h-full w-full" mode={bimMode} centered={hudHovered} />
      </motion.div>

      {/* Rangka garis blueprint 2D mengelilingi seluruh Hero ujung ke ujung (melebar di desktop, meninggi di HP) */}
      <BlueprintBackground className="pointer-events-none absolute inset-0 z-[2] h-full w-full" />

      {/* Gradien keterbacaan tipis agar teks hero tetap kontras tanpa menutupi struktur 3D */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(180deg,rgba(26,11,22,0.42)_0%,rgba(26,11,22,0.32)_58%,rgba(20,33,61,0.22)_100%)] lg:bg-[linear-gradient(90deg,rgba(26,11,22,0.74)_0%,rgba(26,11,22,0.44)_44%,rgba(20,33,61,0.12)_100%)]"
      />

      {/* Koordinat CAD live + kontrol mode BIM (zona penyangga p-3 agar model 3D langsung center sebelum tombol diklik) */}
      <div
        onPointerEnter={() => setHudHovered(true)}
        onPointerLeave={() => setHudHovered(false)}
        onFocus={() => setHudHovered(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setHudHovered(false);
        }}
        className="pointer-events-auto absolute right-1 top-[56px] z-20 flex items-center gap-2 p-3 sm:right-3 sm:top-[68px] lg:right-5 lg:top-[84px]"
      >
        <div
          aria-hidden
          className="hidden items-center gap-2 border border-white/15 bg-[var(--ink)]/55 px-2.5 py-1 font-data text-[10px] tracking-[0.18em] text-white/60 backdrop-blur-sm md:flex"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
          <span>
            CAD // X:<motion.span>{coordXText}</motion.span> Y:<motion.span>{coordYText}</motion.span> MM
          </span>
        </div>
        {!reduce && (
          <div
            role="group"
            aria-label="Mode tampilan model 3D"
            className="pointer-events-auto flex items-center border border-white/15 bg-[var(--ink)]/65 p-0.5 font-data text-[10px] tracking-[0.14em] backdrop-blur-sm"
          >
            {(
              [
                { id: "assembled", label: "UTUH" },
                { id: "exploded", label: "URAI" },
                { id: "xray", label: "X-RAY" },
                { id: "collapsed", label: "HANCUR" },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                data-cursor="MODE"
                aria-pressed={bimMode === m.id}
                onClick={() => setBimMode(m.id)}
                className={`px-2 py-0.5 transition-colors ${
                  bimMode === m.id
                    ? "bg-[var(--accent)] font-semibold text-white"
                    : "text-white/65 hover:text-white"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Grain halus di atas background */}
      <svg aria-hidden className="pointer-events-none absolute inset-0 z-[2] h-full w-full opacity-[0.05]">
        <filter id="hero-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#hero-grain)" />
      </svg>

      {/* Konten rata tengah vertikal; padding atas aman untuk navbar tetap, kanan aman dari ELV di HP */}
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 items-center pl-5 pr-14 pt-24 pb-12 sm:px-5 sm:pt-28 sm:pb-16 md:px-8 lg:pt-32">
        <div className="grid w-full items-center gap-6 md:gap-12 lg:grid-cols-[1fr_auto] lg:gap-16">
          {/* Kolom kiri: tipografi (initial={false} agar SSR langsung terlihat & tidak pernah macet kosong di iOS) */}
          <motion.div
            initial={false}
            animate="visible"
            variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.08, delayChildren: 0.12 } } }}
          >
            <div className="overflow-hidden">
              <motion.p
                variants={mask}
                className="flex items-start gap-2 font-data text-[10px] uppercase tracking-[0.18em] text-white/65 sm:items-center sm:text-[11px] sm:tracking-[0.3em] sm:text-white/60"
              >
                <span
                  aria-hidden
                  className="mt-1 inline-block h-2 w-2 shrink-0 rounded-full bg-[var(--accent)] animate-[blink_2s_ease-in-out_infinite] motion-reduce:animate-none sm:mt-0"
                />
                <span>{t.hero.available}</span>
              </motion.p>
            </div>
            <div className="mt-2.5 overflow-hidden pb-1.5 sm:mt-4">
              <motion.h1
                variants={mask}
                className="font-display font-bold leading-[1.0] tracking-tight"
                style={{ fontSize: "clamp(2.25rem, 9vw, 6.5rem)" }}
              >
                {nama}
              </motion.h1>
            </div>
            <div className="mt-2 overflow-hidden pb-0.5 sm:mt-3">
              <motion.p variants={mask} className="text-base font-semibold text-[var(--accent)] sm:text-lg md:text-xl">
                {tDyn(
                  profile.tagline ?? "Perencana Struktur, Drafter & Pengawas Lapangan",
                )}
              </motion.p>
            </div>
            <motion.p
              variants={rise}
              className="mt-3.5 max-w-[60ch] text-[13px] leading-[1.6] text-white/80 [text-shadow:0_1px_8px_rgba(18,8,18,0.65)] sm:mt-6 sm:text-sm sm:leading-7 sm:text-white/75"
            >
              {tDyn(
                profile.bio ??
                  "Setiap proyek yang baik dimulai dari perencanaan yang matang dan pengawasan yang konsisten. Saya Sajida, lulusan Teknik Sipil Universitas Mataram (IPK 3,65): teliti di gambar, disiplin di lapangan, rapi di laporan. Terbiasa memegang beberapa proyek paralel dan menjaga mutu tetap terkendali. Terbuka untuk posisi penuh waktu maupun kolaborasi proyek, mari berdiskusi.",
              )}
            </motion.p>
            <motion.div
              variants={rise}
              className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-8 sm:flex sm:flex-wrap sm:gap-3"
            >
              <motion.a
                href="#proyek"
                data-cursor="LIHAT"
                whileHover={reduce ? undefined : { y: -2 }}
                whileTap={reduce ? undefined : { scale: 0.98 }}
                className="group inline-flex items-center justify-center gap-2 rounded-[2px] bg-[var(--accent)] px-4 py-3 text-sm font-bold text-[var(--on-accent)] transition-colors hover:bg-[var(--accent-pressed)] sm:px-6 sm:text-[15px]"
              >
                <span>{t.hero.viewProjects}</span>
                <ArrowDown size={16} aria-hidden className="transition-transform duration-200 group-hover:translate-y-0.5" />
              </motion.a>
              {activeCvUrl && (
                <motion.a
                  href={activeCvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="UNDUH"
                  whileHover={reduce ? undefined : { y: -2 }}
                  whileTap={reduce ? undefined : { scale: 0.98 }}
                  className="inline-flex items-center justify-center gap-2 rounded-[2px] border border-white/50 px-4 py-3 text-sm font-bold text-white transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] sm:px-6 sm:text-[15px]"
                >
                  <Download size={16} aria-hidden />
                  <span>{t.hero.downloadCv}</span>
                </motion.a>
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
                initial={false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.72, ease: EASE, delay: 0.3 }}
                className="group relative z-10 bg-[var(--ink)]/30"
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden border border-[var(--accent)]/60">
                  {/* 4 corner marks CAD di dalam bingkai foto */}
                  <span aria-hidden className="pointer-events-none absolute left-1.5 top-1.5 z-20 h-5 w-5 border-l-2 border-t-2 border-[var(--accent)]" />
                  <span aria-hidden className="pointer-events-none absolute right-1.5 top-1.5 z-20 h-4 w-4 border-r-2 border-t-2 border-white/40 transition-colors duration-300 group-hover:border-[var(--accent)]" />
                  <span aria-hidden className="pointer-events-none absolute bottom-1.5 left-1.5 z-20 h-4 w-4 border-b-2 border-l-2 border-white/40 transition-colors duration-300 group-hover:border-[var(--accent)]" />
                  <span aria-hidden className="pointer-events-none absolute bottom-1.5 right-1.5 z-20 h-5 w-5 border-b-2 border-r-2 border-[var(--accent)]" />
                  <Image
                    src={profile.photoUrl}
                    alt={`Foto ${nama}`}
                    fill
                    sizes="(min-width: 1024px) 340px, 80vw"
                    unoptimized={/^https?:\/\//i.test(profile.photoUrl)}
                    className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:group-hover:scale-100"
                    preload
                  />
                </div>
                <figcaption className="flex items-baseline justify-between gap-2 whitespace-nowrap px-0.5 pt-2.5 font-data text-[9px] uppercase tracking-[0.16em] text-white/70 sm:text-[10px] sm:tracking-[0.2em]">
                  <span>{nama}</span>
                  <span className="shrink-0">{t.hero.scale}</span>
                </figcaption>
              </motion.figure>
            </div>
          )}
        </div>
      </div>

      {/* Stat: satu baris horizontal tipis di dasar hero, tanpa kotak tebal */}
      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 pb-8 md:px-8">
        <motion.dl
          initial={false}
          animate="visible"
          variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.08, delayChildren: 0.45 } } }}
          className="grid grid-cols-3 border-t border-white/15 py-4 font-data"
        >
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              variants={{ hidden: { opacity: 0 }, visible: { opacity: 1, transition: { duration: 0.45, ease: EASE } } }}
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
