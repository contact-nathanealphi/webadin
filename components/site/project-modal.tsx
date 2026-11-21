"use client";
// Modal detail proyek: panel putih max 880px, grid studi kasus CAD terstruktur,
// galeri dokumentasi dengan badge perbesar, serta navigasi Prev/Next antar proyek.
// Dimuat lewat next/dynamic dari projects.tsx agar tidak membebani initial bundle.

import { useEffect, useRef } from "react";
import Image from "next/image";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { ArrowLeft, ArrowRight, MessageCircle, X, ZoomIn } from "lucide-react";
import { EASE } from "@/lib/motion";
import { CASE_LABELS, type ProjectData } from "@/components/site/project-shared";
import { useLanguage } from "@/components/site/language-provider";

export default function ProjectModal({
  project,
  num,
  total,
  waUrl,
  reduce,
  onClose,
  onPrev,
  onNext,
  onImageClick,
}: {
  project: ProjectData;
  num: number;
  total?: number;
  waUrl: string;
  reduce: boolean;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onImageClick: (idx: number) => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const images = project.images ?? [];
  const { t, tDyn } = useLanguage();
  const scrollRaw = useMotionValue(0);
  const scrollSpring = useSpring(scrollRaw, { stiffness: 280, damping: 32 });

  const handlePanelScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const maxScroll = el.scrollHeight - el.clientHeight;
    scrollRaw.set(maxScroll > 4 ? Math.min(1, Math.max(0, el.scrollTop / maxScroll)) : 1);
  };

  // Fokus ke panel modal saat terbuka
  useEffect(() => {
    scrollRaw.set(0);
    panelRef.current?.focus();
  }, [project.id, scrollRaw]);

  return (
    <motion.div
      className="fixed inset-0 z-50 grid place-items-end bg-[var(--ink)]/50 backdrop-blur-sm sm:place-items-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduce ? 0.01 : 0.2 }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={project.title}
        tabIndex={-1}
        onScroll={handlePanelScroll}
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.98 }}
        transition={{ duration: reduce ? 0.01 : 0.28, ease: EASE }}
        className="max-h-[92vh] w-full max-w-[880px] overflow-y-auto rounded-t-lg bg-white p-6 outline-none sm:rounded-none sm:border-2 sm:border-[var(--ink)] sm:p-8"
      >
        {/* P3: Garis progress baca di bagian atas lembar detail */}
        <div
          aria-hidden
          className="sticky -top-6 z-30 -mx-6 mb-5 h-[3px] bg-[var(--surface-strong)] sm:-top-8 sm:-mx-8"
        >
          <motion.div
            style={{ scaleX: reduce ? 1 : scrollSpring }}
            className="h-full origin-left bg-[var(--accent)]"
          />
        </div>

        {/* Header: nomor PRJ + badge kategori + tombol tutup */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="flex flex-wrap items-center gap-2">
              <span className="font-data text-xs tracking-wide text-[var(--ink-soft)]">
                PRJ-{String(num).padStart(2, "0")}
              </span>
              <span className="border-2 border-[var(--accent)]/40 px-2 py-0.5 font-data text-[10px] uppercase tracking-wide text-[var(--accent-pressed)]">
                {t.projects.categories[project.category]}
              </span>
            </p>
            <h3 className="mt-2 font-display text-xl font-bold leading-tight text-[var(--ink)]">
              {tDyn(project.title)}
            </h3>
          </div>
          <button
            onClick={onClose}
            aria-label={t.projects.modal.close}
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center border-2 border-[var(--surface-strong)] text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <X size={18} />
          </button>
        </div>

        {/* Deskripsi lengkap */}
        <p className="mt-4 text-[15px] leading-relaxed text-[var(--ink-soft)]">
          {tDyn(project.shortDescription)}
        </p>

        {/* Studi kasus 2 kolom terstruktur (P3: muncul bertahap) */}
        <dl className="mt-6 grid gap-3.5 sm:grid-cols-2">
          {CASE_LABELS.map(([key], idx) => (
            <motion.div
              key={key}
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduce ? 0 : 0.3, delay: reduce ? 0 : idx * 0.055, ease: EASE }}
              className="border-l-2 border-[var(--accent)] bg-[var(--surface)]/65 p-4"
            >
              <dt className="flex items-center gap-2 font-data text-xs font-bold uppercase tracking-wide text-[var(--accent-pressed)]">
                <span className="text-[10px] text-[var(--ink-soft)]">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span>{t.projects.caseLabels[key]}</span>
              </dt>
              <dd className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink)]">
                {tDyn(project[key])}
              </dd>
            </motion.div>
          ))}
        </dl>

        {/* Tools */}
        <div className="mt-6 flex flex-wrap items-center gap-2 border-t-2 border-[var(--surface)] pt-4">
          <span className="font-data text-xs font-medium text-[var(--ink-soft)]">{t.projects.modal.toolsUsed}:</span>
          {project.tools.map((tool) => (
            <span
              key={tool}
              className="border border-[var(--surface-strong)] bg-[var(--paper)] px-2 py-0.5 font-data text-xs text-[var(--ink)]"
            >
              {tool}
            </span>
          ))}
        </div>

        {/* Galeri dokumentasi */}
        <div className="mt-8">
          <h4 className="font-data text-xs font-bold uppercase tracking-wide text-[var(--ink)]">
            {t.projects.modal.docsTitle}
          </h4>
          {images.length > 0 ? (
            <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {images.map((img, idx) => (
                <figure key={img.src} className="flex flex-col">
                  <button
                    onClick={() => onImageClick(idx)}
                    data-cursor="PERBESAR"
                    className="group relative block aspect-[4/3] w-full overflow-hidden border-2 border-[var(--surface-strong)] bg-[var(--surface)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                    aria-label={`Perbesar: ${img.caption ?? "Gambar proyek"}`}
                  >
                    {reduce ? (
                      <Image
                        src={img.src}
                        alt={img.caption ?? `Dokumentasi proyek: ${project.title}`}
                        fill
                        sizes="(min-width: 640px) 430px, 100vw"
                        unoptimized={/^https?:\/\//i.test(img.src)}
                        className="object-contain p-2 transition-transform duration-300 group-hover:scale-[1.04]"
                      />
                    ) : (
                      <>
                        {/* Lapisan plot blueprint yang tersingkap saat scanner melintas */}
                        <motion.div
                          key={`bp-${project.id}-${img.src}`}
                          aria-hidden
                          initial={{ opacity: 0.9 }}
                          animate={{ opacity: 0 }}
                          transition={{ duration: 0.4, delay: 0.55 }}
                          className="blueprint-grid absolute inset-0 flex items-center justify-center bg-[var(--ink)]"
                        >
                          <span className="font-data text-[10px] tracking-[0.22em] text-white/75">
                            PLOTTING // DOK-{String(idx + 1).padStart(2, "0")}
                          </span>
                        </motion.div>
                        <motion.div
                          key={`rev-${project.id}-${img.src}`}
                          initial={{ clipPath: "inset(0% 100% 0% 0%)" }}
                          animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
                          transition={{ duration: 0.85, ease: EASE }}
                          className="absolute inset-0"
                        >
                          <Image
                            src={img.src}
                            alt={img.caption ?? `Dokumentasi proyek: ${project.title}`}
                            fill
                            sizes="(min-width: 640px) 430px, 100vw"
                            unoptimized={/^https?:\/\//i.test(img.src)}
                            className="object-contain p-2 transition-transform duration-300 group-hover:scale-[1.04]"
                          />
                        </motion.div>
                        <motion.span
                          key={`beam-${project.id}-${img.src}`}
                          aria-hidden
                          initial={{ left: "0%", opacity: 1 }}
                          animate={{ left: "100%", opacity: [1, 1, 0] }}
                          transition={{ duration: 0.85, ease: EASE, times: [0, 0.88, 1] }}
                          className="pointer-events-none absolute inset-y-0 z-10 w-[2px] bg-[var(--accent)] shadow-[0_0_14px_2px_rgba(229,72,127,0.9)]"
                        />
                      </>
                    )}
                    <span className="pointer-events-none absolute bottom-2 right-2 z-20 flex items-center gap-1 border border-[var(--surface-strong)] bg-white/95 px-2 py-1 font-data text-[10px] font-semibold uppercase tracking-wider text-[var(--ink)] opacity-0 shadow-sm transition-opacity duration-200 group-hover:opacity-100">
                      <ZoomIn size={12} aria-hidden className="text-[var(--accent)]" />
                      {t.projects.modal.zoom}
                    </span>
                  </button>
                  {img.caption && (
                    <figcaption className="mt-1.5 font-data text-[11px] text-[var(--ink-soft)]">
                      {img.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          ) : (
            <div className="mt-3 border-2 border-dashed border-[var(--accent)]/30 bg-[var(--surface)] p-5 text-center">
              <p className="text-sm text-[var(--ink-soft)]">
                Dokumentasi proyek tersedia saat wawancara atau atas permintaan.
              </p>
            </div>
          )}
        </div>

        {/* Footer: hubungi + navigasi antar proyek */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t-2 border-[var(--surface)] pt-5">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-[2px] bg-[var(--accent)] px-4 py-2.5 text-sm font-bold text-[var(--on-accent)] transition-colors hover:bg-[var(--accent-pressed)]"
          >
            <MessageCircle size={16} aria-hidden />
            <span>{t.nav.ctaDesktop}</span>
          </a>

          {total && total > 1 && onPrev && onNext && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onPrev}
                aria-label={t.projects.modal.prev}
                className="flex min-h-[40px] items-center gap-1.5 border-2 border-[var(--surface-strong)] px-3 py-1.5 font-data text-xs font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <ArrowLeft size={14} aria-hidden />
                <span className="hidden sm:inline">{t.projects.modal.prev}</span>
              </button>
              <span className="px-1 font-data text-xs text-[var(--ink-soft)]">
                {num} / {total}
              </span>
              <button
                type="button"
                onClick={onNext}
                aria-label={t.projects.modal.next}
                className="flex min-h-[40px] items-center gap-1.5 border-2 border-[var(--surface-strong)] px-3 py-1.5 font-data text-xs font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <span className="hidden sm:inline">{t.projects.modal.next}</span>
                <ArrowRight size={14} aria-hidden />
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
