"use client";
// Modal detail proyek: panel putih max 880px, scroll internal, galeri dokumentasi
// (grid 2 kolom / 1 kolom mobile) atau keterangan bila tanpa gambar.
// Dimuat lewat next/dynamic dari projects.tsx agar tidak membebani initial bundle.

import { useEffect, useRef } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { EASE } from "@/lib/motion";
import { CATEGORY_LABEL, CASE_LABELS, type ProjectData } from "@/components/site/project-shared";

export default function ProjectModal({
  project,
  num,
  waUrl,
  reduce,
  onClose,
  onImageClick,
}: {
  project: ProjectData;
  num: number;
  waUrl: string;
  reduce: boolean;
  onClose: () => void;
  onImageClick: (idx: number) => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const images = project.images ?? [];

  // Fokus ke panel modal saat terbuka
  useEffect(() => {
    panelRef.current?.focus();
  }, []);

  return (
    <motion.div
      className="fixed inset-0 z-50 grid place-items-end bg-[var(--ink)]/45 backdrop-blur-sm sm:place-items-center sm:p-6"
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
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
        transition={{ duration: reduce ? 0.01 : 0.3, ease: EASE }}
        className="max-h-[92vh] w-full max-w-[880px] overflow-y-auto rounded-t-lg bg-white p-6 outline-none sm:rounded-none sm:border-2 sm:border-[var(--ink)] sm:p-8"
      >
        {/* Header: nomor PRJ + badge kategori + tombol tutup */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="flex flex-wrap items-center gap-2">
              <span className="font-data text-xs tracking-wide text-[var(--ink-soft)]">
                PRJ-{String(num).padStart(2, "0")}
              </span>
              <span className="border-2 border-[var(--accent)]/40 px-2 py-0.5 font-data text-[10px] uppercase tracking-wide text-[var(--accent-pressed)]">
                {CATEGORY_LABEL[project.category]}
              </span>
            </p>
            <h3 className="mt-2 font-display text-xl font-bold leading-tight">{project.title}</h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Tutup detail"
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center border-2 border-[var(--surface-strong)] text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <X size={18} />
          </button>
        </div>

        {/* Deskripsi lengkap */}
        <p className="mt-4 text-[15px] leading-relaxed text-[var(--ink-soft)]">
          {project.shortDescription}
        </p>

        {/* Studi kasus */}
        <dl className="mt-6 space-y-5">
          {CASE_LABELS.map(([key, label]) => (
            <div key={key}>
              <dt className="font-data text-xs font-bold uppercase tracking-wide text-[var(--accent-pressed)]">
                {label}
              </dt>
              <dd className="mt-1 text-[15px] leading-relaxed">{project[key]}</dd>
            </div>
          ))}
        </dl>

        {/* Tools */}
        <p className="mt-6 border-t-2 border-[var(--surface)] pt-4 font-data text-xs text-[var(--ink-soft)]">
          Peralatan: {project.tools.join(" / ")}
        </p>

        {/* Galeri dokumentasi */}
        <div className="mt-8">
          <h4 className="font-data text-xs font-bold uppercase tracking-wide text-[var(--ink)]">
            Dokumentasi
          </h4>
          {images.length > 0 ? (
            <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {images.map((img, idx) => (
                <figure key={img.src} className="flex flex-col">
                  <button
                    onClick={() => onImageClick(idx)}
                    className="group relative block aspect-[4/3] w-full overflow-hidden border-2 border-[var(--surface-strong)] bg-[var(--surface)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                    aria-label={`Perbesar: ${img.caption ?? "Gambar proyek"}`}
                  >
                    <Image
                      src={img.src}
                      alt={img.caption ?? `Dokumentasi proyek: ${project.title}`}
                      fill
                      sizes="(min-width: 640px) 430px, 100vw"
                      className="object-contain p-2 transition-transform duration-300 group-hover:scale-[1.04]"
                    />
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

        {/* Footer: hubungi */}
        <div className="mt-8 border-t-2 border-[var(--surface)] pt-5">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-[2px] bg-[var(--accent)] px-4 py-2.5 text-sm font-bold text-[var(--on-accent)] transition-colors hover:bg-[var(--accent-pressed)]"
          >
            Hubungi Saya
          </a>
        </div>
      </motion.div>
    </motion.div>
  );
}
