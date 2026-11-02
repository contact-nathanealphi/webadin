"use client";
// Daftar proyek: kartu teks (tanpa thumbnail) + filter tab + modal detail
// dengan galeri gambar + lightbox bersama.

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ImageIcon } from "lucide-react";
import { EASE } from "@/lib/motion";
import Lightbox, { type LightboxImage } from "@/components/site/lightbox";
import { CATEGORY_LABEL, type ProjectData } from "@/components/site/project-shared";

export type { ProjectImage, ProjectData } from "@/components/site/project-shared";

// Modal detail di-load terpisah agar tidak membebani bundle awal halaman.
const ProjectModal = dynamic(() => import("@/components/site/project-modal"), { ssr: false });

export default function Projects({ items, waUrl }: { items: ProjectData[]; waUrl: string }) {
  const [filter, setFilter] = useState<"all" | ProjectData["category"]>("all");
  const [open, setOpen] = useState<{ project: ProjectData; num: number } | null>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const reduce = useReducedMotion();
  // Kartu pemicu, untuk mengembalikan fokus saat modal ditutup
  const triggerRef = useRef<HTMLElement | null>(null);

  const visible = filter === "all" ? items : items.filter((p) => p.category === filter);
  const categories = [...new Set(items.map((p) => p.category))];

  // Kunci scroll body saat modal terbuka
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  // Tutup modal dengan ESC (hanya jika lightbox tidak aktif)
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && lightboxIdx === null) setOpen(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, lightboxIdx]);

  const closeModal = useCallback(() => {
    setOpen(null);
    setLightboxIdx(null);
    // Kembalikan fokus ke kartu pemicu
    triggerRef.current?.focus();
  }, []);
  const closeLightbox = useCallback(() => setLightboxIdx(null), []);
  const navigateLightbox = useCallback((idx: number) => setLightboxIdx(idx), []);

  // Lightbox images dari proyek yang terbuka
  const projectImages: LightboxImage[] = open?.project.images?.map((img) => ({
    src: img.src,
    alt: img.caption ?? `Dokumentasi: ${open.project.title}`,
    caption: img.caption,
  })) ?? [];

  return (
    <div>
      {/* Filter tab */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter kategori">
        <FilterChip active={filter === "all"} onClick={() => setFilter("all")}>
          Semua ({items.length})
        </FilterChip>
        {categories.map((c) => (
          <FilterChip key={c} active={filter === c} onClick={() => setFilter(c)}>
            {CATEGORY_LABEL[c]} ({items.filter((p) => p.category === c).length})
          </FilterChip>
        ))}
      </div>

      {/* Grid kartu teks */}
      <ul className="mt-8 grid items-stretch gap-6 sm:grid-cols-2">
        {visible.map((p, i) => (
          <motion.li
            key={p.id}
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: i * 0.08, ease: EASE }}
            className="project-card"
          >
            <ProjectCard
              project={p}
              index={i}
              reduce={!!reduce}
              onOpen={(el) => {
                triggerRef.current = el;
                setOpen({ project: p, num: i + 1 });
              }}
            />
          </motion.li>
        ))}
      </ul>

      {/* Modal detail */}
      <AnimatePresence>
        {open && (
          <ProjectModal
            project={open.project}
            num={open.num}
            waUrl={waUrl}
            reduce={!!reduce}
            onClose={closeModal}
            onImageClick={(idx) => setLightboxIdx(idx)}
          />
        )}
      </AnimatePresence>

      {/* Lightbox gambar proyek (z-60, di atas modal z-50) */}
      <Lightbox
        images={projectImages}
        openIdx={lightboxIdx}
        onClose={closeLightbox}
        onNavigate={navigateLightbox}
      />
    </div>
  );
}

// ─── Kartu proyek (teks saja, tanpa thumbnail) ────────────────────────────────

function ProjectCard({
  project: p,
  index,
  reduce,
  onOpen,
}: {
  project: ProjectData;
  index: number;
  reduce: boolean;
  onOpen: (el: HTMLElement) => void;
}) {
  const imgCount = p.images?.length ?? 0;

  return (
    <button
      onClick={(e) => onOpen(e.currentTarget)}
      aria-haspopup="dialog"
      aria-label={`Lihat detail proyek: ${p.title}`}
      tabIndex={0}
      className={`group flex h-full w-full flex-col border-2 border-[var(--surface-strong)] bg-white p-5 text-left transition-[border-color,box-shadow,transform] duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2 ${
        reduce ? "" : "hover:-translate-y-1 hover:border-[var(--accent)] hover:shadow-[0_8px_30px_rgba(229,72,127,0.18)]"
      }`}
    >
      {/* Baris atas: nomor PRJ + badge kategori */}
      <span className="flex items-center justify-between gap-3">
        <span className="font-data text-[10px] tracking-wide text-[var(--ink-soft)]">
          PRJ-{String(index + 1).padStart(2, "0")}
        </span>
        <span className="border-2 border-[var(--accent)]/40 px-2 py-0.5 font-data text-[10px] uppercase tracking-wide text-[var(--accent-pressed)]">
          {CATEGORY_LABEL[p.category]}
        </span>
      </span>

      {/* Judul + panah */}
      <span className="mt-3 flex items-start justify-between gap-3">
        <span className="font-display text-lg font-bold leading-snug text-[var(--ink)]">
          {p.title}
        </span>
        <ArrowUpRight
          size={18}
          className="mt-1 shrink-0 text-[var(--accent)] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        />
      </span>

      {/* Deskripsi */}
      <span className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--ink-soft)]">
        {p.shortDescription}
      </span>

      {/* Baris bawah: tools + label dokumentasi */}
      <span className="mt-auto flex flex-wrap items-center gap-2 pt-4">
        {p.tools.slice(0, 3).map((t) => (
          <span key={t} className="border border-[var(--surface-strong)] px-1.5 py-0.5 font-data text-[10px] text-[var(--ink-soft)]">
            {t}
          </span>
        ))}
        {p.tools.length > 3 && (
          <span className="font-data text-[10px] text-[var(--ink-soft)]">+{p.tools.length - 3}</span>
        )}
        {imgCount > 0 && (
          <span className="ml-auto flex items-center gap-1 font-data text-[10px] text-[var(--accent)]">
            <ImageIcon size={12} aria-hidden />
            {imgCount} DOKUMENTASI
          </span>
        )}
      </span>
    </button>
  );
}

// ─── Filter chip (tidak berubah) ─────────────────────────────────────────────

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`relative border-2 px-4 py-2 text-sm font-semibold transition-colors ${
        active
          ? "border-[var(--accent)] text-[var(--on-accent)]"
          : "border-[var(--surface-strong)] bg-white text-[var(--ink)] hover:border-[var(--accent)]"
      }`}
    >
      {active && (
        <motion.span
          layoutId="filter-active-bg"
          className="absolute inset-0 bg-[var(--accent)]"
          transition={{ duration: 0.3, ease: EASE }}
        />
      )}
      <span className="relative">{children}</span>
    </button>
  );
}
