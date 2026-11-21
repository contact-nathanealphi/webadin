"use client";
// Daftar proyek: kartu CAD dengan tanda siku saat hover, filter tab dengan transisi
// layout halus, modal detail + navigasi Prev/Next, dan lightbox bersama.

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { ArrowUpRight, ImageIcon } from "lucide-react";
import { EASE, SPRING_SNAPPY } from "@/lib/motion";
import Lightbox, { type LightboxImage } from "@/components/site/lightbox";
import { CATEGORY_LABEL, type ProjectData } from "@/components/site/project-shared";

export type { ProjectImage, ProjectData } from "@/components/site/project-shared";

// Modal detail di-load terpisah agar tidak membebani bundle awal halaman.
const ProjectModal = dynamic(() => import("@/components/site/project-modal"), { ssr: false });

export default function Projects({ items, waUrl }: { items: ProjectData[]; waUrl: string }) {
  const [filter, setFilter] = useState<"all" | ProjectData["category"]>("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const reduce = useReducedMotion();
  // Kartu pemicu, untuk mengembalikan fokus saat modal ditutup
  const triggerRef = useRef<HTMLElement | null>(null);

  const visible = filter === "all" ? items : items.filter((p) => p.category === filter);
  const categories = [...new Set(items.map((p) => p.category))];

  const openIndex = openId ? visible.findIndex((p) => p.id === openId) : -1;
  const openProject = openIndex >= 0 ? visible[openIndex] : null;

  const closeModal = useCallback(() => {
    setOpenId(null);
    setLightboxIdx(null);
    triggerRef.current?.focus();
  }, []);

  const stepProject = useCallback(
    (dir: 1 | -1) => {
      if (openIndex < 0 || visible.length <= 1) return;
      const nextIdx = (openIndex + dir + visible.length) % visible.length;
      setOpenId(visible[nextIdx].id);
      setLightboxIdx(null);
    },
    [openIndex, visible],
  );

  // Kunci scroll body saat modal terbuka
  useEffect(() => {
    if (!openProject) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [openProject]);

  // Keyboard modal: ESC tutup, panah kiri/kanan pindah proyek (jika lightbox tidak aktif)
  useEffect(() => {
    if (!openProject) return;
    const onKey = (e: KeyboardEvent) => {
      if (lightboxIdx !== null) return;
      if (e.key === "Escape") closeModal();
      if (e.key === "ArrowRight") stepProject(1);
      if (e.key === "ArrowLeft") stepProject(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openProject, lightboxIdx, closeModal, stepProject]);

  const closeLightbox = useCallback(() => setLightboxIdx(null), []);
  const navigateLightbox = useCallback((idx: number) => setLightboxIdx(idx), []);

  // Lightbox images dari proyek yang terbuka
  const projectImages: LightboxImage[] =
    openProject?.images?.map((img) => ({
      src: img.src,
      alt: img.caption ?? `Dokumentasi: ${openProject.title}`,
      caption: img.caption,
    })) ?? [];

  return (
    <LayoutGroup>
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
        <motion.ul layout className="relative mt-8 grid items-stretch gap-6 sm:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {visible.map((p, i) => (
              <motion.li
                key={p.id}
                layout="position"
                initial={reduce ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
                transition={{
                  duration: 0.32,
                  delay: Math.min(i, 5) * 0.04,
                  ease: EASE,
                }}
                className="project-card"
              >
                <ProjectCard
                  project={p}
                  index={i}
                  reduce={!!reduce}
                  onOpen={(el) => {
                    triggerRef.current = el;
                    setOpenId(p.id);
                  }}
                />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>

        {/* Modal detail */}
        <AnimatePresence>
          {openProject && (
            <ProjectModal
              project={openProject}
              num={openIndex + 1}
              total={visible.length}
              waUrl={waUrl}
              reduce={!!reduce}
              onClose={closeModal}
              onPrev={() => stepProject(-1)}
              onNext={() => stepProject(1)}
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
    </LayoutGroup>
  );
}

// ─── Kartu proyek ─────────────────────────────────────────────────────────────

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
  const [hovered, setHovered] = useState(false);
  const spotX = useMotionValue(0);
  const spotY = useMotionValue(0);
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const springX = useSpring(tiltX, { stiffness: 260, damping: 24, mass: 0.5 });
  const springY = useSpring(tiltY, { stiffness: 260, damping: 24, mass: 0.5 });
  const spotlight = useMotionTemplate`radial-gradient(280px circle at ${spotX}px ${spotY}px, rgba(229,72,127,0.14), transparent 72%)`;

  function handlePointerMove(e: React.PointerEvent<HTMLButtonElement>) {
    if (reduce || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    spotX.set(x);
    spotY.set(y);
    const nx = x / rect.width;
    const ny = y / rect.height;
    tiltX.set(-(ny - 0.5) * 7);
    tiltY.set((nx - 0.5) * 7);
  }

  function handlePointerEnter(e: React.PointerEvent<HTMLButtonElement>) {
    if (!reduce && e.pointerType === "mouse") setHovered(true);
  }

  function handlePointerLeave() {
    setHovered(false);
    tiltX.set(0);
    tiltY.set(0);
  }

  return (
    <motion.button
      onClick={(e) => onOpen(e.currentTarget)}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      data-cursor="DETAIL"
      aria-haspopup="dialog"
      aria-label={`Lihat detail proyek: ${p.title}`}
      tabIndex={0}
      style={
        reduce
          ? undefined
          : {
              rotateX: springX,
              rotateY: springY,
              transformPerspective: 900,
            }
      }
      className={`group relative flex h-full w-full flex-col overflow-hidden border-2 border-[var(--surface-strong)] bg-white p-5 text-left transition-[border-color,box-shadow] duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2 ${
        reduce
          ? "hover:border-[var(--accent)]"
          : "hover:border-[var(--accent)] hover:shadow-[0_8px_30px_rgba(229,72,127,0.18)]"
      }`}
    >
      {/* Spotlight pink halus mengikuti kursor (desktop mouse only) */}
      {!reduce && (
        <motion.span
          aria-hidden
          style={{ background: spotlight }}
          className={`pointer-events-none absolute inset-0 transition-opacity duration-200 ${
            hovered ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
      {/* Tanda siku CAD saat hover */}
      <span
        aria-hidden
        className="pointer-events-none absolute left-1.5 top-1.5 h-3 w-3 scale-75 border-l-2 border-t-2 border-[var(--accent)] opacity-0 transition-[opacity,transform] duration-200 group-hover:scale-100 group-hover:opacity-100"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-2 right-1.5 h-3 w-3 scale-75 border-b-2 border-r-2 border-[var(--accent)] opacity-0 transition-[opacity,transform] duration-200 group-hover:scale-100 group-hover:opacity-100"
      />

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
        <span className="font-display text-lg font-bold leading-snug text-[var(--ink)] transition-colors duration-200 group-hover:text-[var(--accent-pressed)]">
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

      {/* Garis drafting bawah saat hover */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-[var(--accent)] transition-transform duration-300 group-hover:scale-x-100"
      />
    </motion.button>
  );
}

// ─── Filter chip ──────────────────────────────────────────────────────────────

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
          transition={SPRING_SNAPPY}
        />
      )}
      <span className="relative">{children}</span>
    </button>
  );
}
