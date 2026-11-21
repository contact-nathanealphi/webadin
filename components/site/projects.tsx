"use client";
// Daftar proyek: kartu CAD dengan tanda siku saat hover, filter tab dengan transisi
// layout halus, modal detail + navigasi Prev/Next, dan lightbox bersama.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
import { type ProjectData } from "@/components/site/project-shared";
import { useLanguage } from "@/components/site/language-provider";

export type { ProjectImage, ProjectData } from "@/components/site/project-shared";

// Modal detail di-load terpisah agar tidak membebani bundle awal halaman.
const ProjectModal = dynamic(() => import("@/components/site/project-modal"), { ssr: false });

export default function Projects({ items, waUrl }: { items: ProjectData[]; waUrl: string }) {
  const [filter, setFilter] = useState<"all" | ProjectData["category"]>("all");
  const [selectedTool, setSelectedTool] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const reduce = useReducedMotion();
  const { t } = useLanguage();
  // Kartu pemicu, untuk mengembalikan fokus saat modal ditutup
  const triggerRef = useRef<HTMLElement | null>(null);

  const topTools = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of items) {
      for (const tool of p.tools) {
        counts.set(tool, (counts.get(tool) ?? 0) + 1);
      }
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 8)
      .map(([name, count]) => ({ name, count }));
  }, [items]);

  const visible = items.filter(
    (p) => (filter === "all" || p.category === filter) && (!selectedTool || p.tools.includes(selectedTool)),
  );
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
            {t.projects.all} ({items.length})
          </FilterChip>
          {categories.map((c) => (
            <FilterChip key={c} active={filter === c} onClick={() => setFilter(c)}>
              {t.projects.categories[c]} ({items.filter((p) => p.category === c).length})
            </FilterChip>
          ))}
        </div>

        {/* P5: Chip filter & highlight perangkat/tools */}
        {topTools.length > 0 && (
          <div
            className="mt-3 flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label={t.projects.toolFilterLabel}
          >
            {topTools.map((tool) => {
              const active = selectedTool === tool.name;
              return (
                <button
                  key={tool.name}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedTool(active ? null : tool.name)}
                  className={`inline-flex items-center gap-1.5 border px-2 py-1 font-data text-[10px] tracking-wide transition-colors ${
                    active
                      ? "border-[var(--ink)] bg-[var(--ink)] font-semibold text-white"
                      : "border-[var(--ink)]/15 bg-white text-[var(--ink-soft)] hover:border-[var(--accent)] hover:text-[var(--ink)]"
                  }`}
                >
                  <span
                    aria-hidden
                    className={`h-1 w-1 ${active ? "bg-[var(--accent)]" : "bg-current opacity-60"}`}
                  />
                  <span>{tool.name}</span>
                  <span className={active ? "text-white/70" : "text-[var(--ink-soft)]/70"}>
                    ({tool.count})
                  </span>
                </button>
              );
            })}
            {selectedTool && (
              <button
                type="button"
                onClick={() => setSelectedTool(null)}
                className="ml-1 font-data text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-pressed)] underline-offset-2 hover:underline"
              >
                {t.projects.clearTool}
              </button>
            )}
          </div>
        )}

        {/* Garis dimensi denah yang menggambar ulang saat filter berubah */}
        <div className="mt-5 flex items-center gap-3" aria-live="polite">
          <div className="relative flex flex-1 items-center" aria-hidden>
            <span className="h-2.5 w-[1.5px] shrink-0 bg-[var(--accent)]" />
            <motion.span
              key={`dim-${filter}-${selectedTool ?? "all"}`}
              initial={reduce ? false : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: reduce ? 0 : 0.45, ease: EASE }}
              className="h-[1.5px] w-full origin-left bg-gradient-to-r from-[var(--accent)] via-[var(--accent)]/60 to-[var(--surface-strong)]"
            />
            <span className="h-2.5 w-[1.5px] shrink-0 bg-[var(--accent)]/60" />
          </div>
          <span className="shrink-0 font-data text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--ink-soft)]">
            {t.projects.planLabel} {"//"} {filter === "all" ? t.projects.all : t.projects.categories[filter]}
            {selectedTool ? ` · ${selectedTool}` : ""} · {visible.length} {t.projects.projectUnit}
          </span>
        </div>

        {/* Grid kartu teks */}
        <motion.ul layout className="relative mt-6 grid items-stretch gap-6 sm:grid-cols-2">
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
                  activeTool={selectedTool}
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

const CATEGORY_CODE: Record<ProjectData["category"], string> = {
  STRUKTUR: "STR",
  JALAN_TRANSPORTASI: "TRN",
  MANAJEMEN_KONSTRUKSI: "MK",
};

function ProjectSchematicSvg({
  category,
  reduce,
}: {
  category: ProjectData["category"];
  reduce: boolean;
}) {
  const accentDraw = reduce
    ? ""
    : "[stroke-dasharray:140] [stroke-dashoffset:36] transition-[stroke-dashoffset] duration-700 ease-out group-hover:[stroke-dashoffset:0]";

  return (
    <svg
      aria-hidden
      viewBox="0 0 160 112"
      fill="none"
      className="pointer-events-none absolute -bottom-1 -right-1 h-28 w-36 text-[var(--ink)] opacity-[0.09] transition-all duration-500 ease-out group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 group-hover:scale-[1.03] group-hover:opacity-[0.22] motion-reduce:transform-none motion-reduce:transition-none"
    >
      {category === "STRUKTUR" && (
        <g stroke="currentColor" strokeWidth="1.25">
          {/* Garis elevasi tanah + pondasi telapak */}
          <line x1="14" y1="96" x2="148" y2="96" strokeDasharray="3 3" />
          <rect x="24" y="88" width="16" height="8" />
          <rect x="72" y="88" width="16" height="8" />
          <rect x="120" y="88" width="16" height="8" />
          {/* Kolom & balok portal 2 bentang 2 lantai */}
          <path d="M32 88V24M80 88V24M128 88V24M32 56H128M32 24H128" />
          {/* Breising silang & garis dimensi atas beranimasi halus */}
          <path
            d="M32 88L80 56M80 88L32 56M32 14H128M32 11V17M128 11V17"
            stroke="var(--accent)"
            className={accentDraw}
          />
        </g>
      )}
      {category === "JALAN_TRANSPORTASI" && (
        <g stroke="currentColor" strokeWidth="1.25">
          {/* Garis kontur & potongan melintang */}
          <path d="M12 36C48 22 92 48 148 30" strokeOpacity="0.6" />
          <path d="M16 92C58 76 102 98 148 80" strokeOpacity="0.6" />
          {/* Tepi perkerasan trase alinyemen horizontal S-curve */}
          <path d="M10 74C46 74 62 42 98 42C122 42 136 52 150 54" />
          <path d="M10 90C52 90 68 58 98 58C122 58 136 68 150 70" />
          {/* Garis sumbu centerline jalan */}
          <path
            d="M10 82C49 82 65 50 98 50C122 50 136 60 150 62"
            stroke="var(--accent)"
            strokeWidth="1.5"
            className={accentDraw}
          />
        </g>
      )}
      {category === "MANAJEMEN_KONSTRUKSI" && (
        <g stroke="currentColor" strokeWidth="1.25">
          {/* Sumbu matriks jadwal proyek */}
          <path d="M20 18V94H146" />
          <line x1="20" y1="42" x2="146" y2="42" strokeOpacity="0.35" strokeDasharray="2 3" />
          <line x1="20" y1="68" x2="146" y2="68" strokeOpacity="0.35" strokeDasharray="2 3" />
          {/* Batang pekerjaan Gantt */}
          <rect x="28" y="26" width="44" height="8" />
          <rect x="64" y="50" width="48" height="8" />
          <rect x="102" y="76" width="38" height="8" />
          {/* Jalur kritis & milestone ketupat */}
          <path
            d="M72 30H88V54M112 54H122V80M46 18L50 22L46 26L42 22Z"
            stroke="var(--accent)"
            strokeWidth="1.4"
            className={accentDraw}
          />
        </g>
      )}
    </svg>
  );
}

function ProjectCard({
  project: p,
  index,
  activeTool,
  reduce,
  onOpen,
}: {
  project: ProjectData;
  index: number;
  activeTool: string | null;
  reduce: boolean;
  onOpen: (el: HTMLElement) => void;
}) {
  const imgCount = p.images?.length ?? 0;
  const thumbSrc = p.thumbnailUrl || p.images?.[0]?.src || null;
  const { t, tDyn } = useLanguage();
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
      className={`millimeter-grid group relative flex h-full w-full flex-col overflow-hidden border-2 border-[var(--surface-strong)] bg-white p-5 text-left transition-[border-color,box-shadow] duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2 ${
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
          className={`pointer-events-none absolute inset-0 z-0 transition-opacity duration-200 ${
            hovered ? "opacity-100" : "opacity-0"
          }`}
        />
      )}

      {/* Bingkai garis tipis internal & tanda siku CAD di keempat pojok */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-1.5 z-0 border border-[var(--ink)]/[0.07] transition-colors duration-200 group-hover:border-[var(--accent)]/30"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute left-1.5 top-1.5 z-20 h-3 w-3 scale-75 border-l-2 border-t-2 border-[var(--accent)] opacity-0 transition-[opacity,transform] duration-200 group-hover:scale-100 group-hover:opacity-100 motion-reduce:transform-none motion-reduce:transition-none"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute right-1.5 top-1.5 z-20 h-2.5 w-2.5 border-r border-t border-[var(--ink)]/35 opacity-0 transition-opacity duration-200 group-hover:opacity-80 motion-reduce:transition-none"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-1.5 left-1.5 z-20 h-2.5 w-2.5 border-b border-l border-[var(--ink)]/35 opacity-0 transition-opacity duration-200 group-hover:opacity-80 motion-reduce:transition-none"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-1.5 right-1.5 z-20 h-3 w-3 scale-75 border-b-2 border-r-2 border-[var(--accent)] opacity-0 transition-[opacity,transform] duration-200 group-hover:scale-100 group-hover:opacity-100 motion-reduce:transform-none motion-reduce:transition-none"
      />

      {/* Watermark skematik SVG sesuai kategori sipil */}
      <ProjectSchematicSvg category={p.category} reduce={reduce} />

      {/* Etiket Gambar (Title Block) ala DED di sisi atas */}
      <span className="relative z-10 -mx-5 -mt-5 mb-4 block self-stretch bg-[var(--surface)]/85">
        <span className="flex items-center justify-between gap-3 px-5 py-2.5">
          <span className="font-data text-[10px] font-semibold tracking-[0.14em] text-[var(--ink-soft)]">
            DWG // PRJ-{String(index + 1).padStart(2, "0")} · {CATEGORY_CODE[p.category]}
          </span>
          <span className="border border-[var(--accent)]/45 bg-white/90 px-2 py-0.5 font-data text-[10px] font-semibold uppercase tracking-wide text-[var(--accent-pressed)]">
            {t.projects.categories[p.category]}
          </span>
        </span>
        <motion.span
          aria-hidden
          initial={reduce ? false : { scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: reduce ? 0 : 0.42, delay: Math.min(index, 5) * 0.04, ease: EASE }}
          className="block h-[1.5px] w-full origin-left bg-[var(--ink)]/75"
        />
      </span>

      {/* P2: Preview blueprint -> foto dengan clip-path laser scan saat hover */}
      {thumbSrc && (
        <span className="relative z-10 mb-3.5 block aspect-[16/9] w-full overflow-hidden border border-[var(--ink)]/15 bg-[var(--ink)]">
          {/* eslint-disable-next-line @next/next/no-img-element -- thumbnail proyek ber-overlay scan */}
          <img
            src={thumbSrc}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover opacity-40 grayscale contrast-125"
          />
          <span aria-hidden className="blueprint-grid pointer-events-none absolute inset-0" />
          {/* eslint-disable-next-line @next/next/no-img-element -- reveal foto penuh saat hover */}
          <img
            src={thumbSrc}
            alt={tDyn(p.title)}
            loading="lazy"
            className={`absolute inset-0 h-full w-full object-cover transition-[clip-path] duration-500 ease-out motion-reduce:transition-none ${
              reduce
                ? "[clip-path:inset(0_0%_0_0)]"
                : "[clip-path:inset(0_100%_0_0)] group-hover:[clip-path:inset(0_0%_0_0)] group-focus-visible:[clip-path:inset(0_0%_0_0)]"
            }`}
          />
          {!reduce && (
            <span
              aria-hidden
              className="pointer-events-none absolute inset-y-0 left-0 w-[2px] bg-[var(--accent)] opacity-0 shadow-[0_0_10px_2px_rgba(229,72,127,0.85)] transition-[left,opacity] duration-500 ease-out group-hover:left-full group-hover:opacity-100 motion-reduce:hidden"
            />
          )}
          <span className="pointer-events-none absolute bottom-2 left-2 border border-white/25 bg-[var(--ink)]/80 px-1.5 py-0.5 font-data text-[9px] uppercase tracking-[0.16em] text-white/85">
            {t.projects.photoScan}
          </span>
        </span>
      )}

      {/* Judul + panah */}
      <span className="relative z-10 flex items-start justify-between gap-3">
        <span className="font-display text-lg font-bold leading-snug text-[var(--ink)] transition-colors duration-200 group-hover:text-[var(--accent-pressed)]">
          {tDyn(p.title)}
        </span>
        <ArrowUpRight
          size={18}
          className="mt-1 shrink-0 text-[var(--accent)] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transform-none motion-reduce:transition-none"
        />
      </span>

      {/* Deskripsi */}
      <span className="relative z-10 mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--ink-soft)]">
        {tDyn(p.shortDescription)}
      </span>

      {/* Baris bawah: Spec Tag tools + label dokumentasi */}
      <span className="relative z-10 mt-auto flex flex-wrap items-center gap-2 pt-4">
        {p.tools.slice(0, 3).map((tool) => {
          const isHighlighted = activeTool === tool;
          return (
            <span
              key={tool}
              className={`inline-flex items-center gap-1.5 border px-2 py-0.5 font-data text-[10px] transition-colors ${
                isHighlighted
                  ? "border-[var(--accent)] bg-[var(--accent)] font-semibold text-white"
                  : "border-[var(--ink)]/15 bg-white/90 text-[var(--ink)]/80"
              }`}
            >
              <span
                aria-hidden
                className={`h-1 w-1 shrink-0 ${isHighlighted ? "bg-white" : "bg-[var(--accent)]"}`}
              />
              {tool}
            </span>
          );
        })}
        {p.tools.length > 3 && (
          <span className="font-data text-[10px] text-[var(--ink-soft)]">+{p.tools.length - 3}</span>
        )}
        {imgCount > 0 && (
          <span className="ml-auto flex items-center gap-1 font-data text-[10px] text-[var(--accent)]">
            <ImageIcon size={12} aria-hidden />
            {imgCount} {t.projects.docs}
          </span>
        )}
      </span>

      {/* Garis drafting bawah saat hover */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[2px] origin-left scale-x-0 bg-[var(--accent)] transition-transform duration-300 group-hover:scale-x-100 motion-reduce:transform-none motion-reduce:transition-none"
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
