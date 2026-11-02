"use client";
// Lightbox gambar bersama: dipakai oleh Sertifikat dan Proyek.
// Menerima array gambar, index terbuka, dan callback navigasi.
// Z-index 60 agar selalu di atas modal (z-50). Hormati prefers-reduced-motion.

import { useEffect, useCallback } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { EASE } from "@/lib/motion";

export type LightboxImage = {
  src: string;
  alt: string;
  caption?: string;
  rotate?: number | null;
};

export default function Lightbox({
  images,
  openIdx,
  onClose,
  onNavigate,
}: {
  images: LightboxImage[];
  openIdx: number | null;
  onClose: () => void;
  onNavigate: (idx: number) => void;
}) {
  const reduce = useReducedMotion();

  const move = useCallback(
    (dir: 1 | -1) => {
      if (openIdx === null || images.length === 0) return;
      onNavigate((openIdx + dir + images.length) % images.length);
    },
    [openIdx, images.length, onNavigate],
  );

  // Keyboard: ESC tutup, panah navigasi
  useEffect(() => {
    if (openIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") move(1);
      if (e.key === "ArrowLeft") move(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openIdx, onClose, move]);

  const current = openIdx !== null ? images[openIdx] : null;

  return (
    <AnimatePresence>
      {current && (
        <motion.div
          className="fixed inset-0 z-[60] grid place-items-center bg-[var(--ink)]/85 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0.01 : 0.25 }}
          onClick={(e) => e.target === e.currentTarget && onClose()}
          role="dialog"
          aria-modal="true"
          aria-label={current.alt}
        >
          {/* Tombol tutup */}
          <button
            onClick={onClose}
            aria-label="Tutup"
            className="absolute right-4 top-4 z-10 min-h-[44px] min-w-[44px] border-2 border-[var(--surface-strong)]/50 p-2 text-[var(--surface-strong)] hover:border-[var(--accent)] hover:text-white"
          >
            <X size={18} />
          </button>

          {/* Navigasi panah */}
          {images.length > 1 && (
            <>
              <button
                onClick={() => move(-1)}
                aria-label="Gambar sebelumnya"
                className="absolute left-3 top-1/2 z-10 min-h-[44px] min-w-[44px] -translate-y-1/2 border-2 border-[var(--surface-strong)]/50 p-2 text-[var(--surface-strong)] hover:border-[var(--accent)] hover:text-white sm:left-6"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                onClick={() => move(1)}
                aria-label="Gambar berikutnya"
                className="absolute right-3 top-1/2 z-10 min-h-[44px] min-w-[44px] -translate-y-1/2 border-2 border-[var(--surface-strong)]/50 p-2 text-[var(--surface-strong)] hover:border-[var(--accent)] hover:text-white sm:right-6"
              >
                <ChevronRight size={20} />
              </button>
            </>
          )}

          {/* Gambar */}
          <motion.figure
            key={current.src}
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="max-h-[92vh] w-full max-w-4xl border-2 border-[var(--surface-strong)] bg-white"
          >
            {current.rotate ? (
              <div className="grid max-h-[74vh] place-items-center overflow-hidden bg-[var(--surface)]">
                {/* eslint-disable-next-line @next/next/no-img-element -- zoom penuh + rotasi CSS */}
                <img
                  src={current.src}
                  alt={current.alt}
                  style={{ transform: `rotate(${current.rotate}deg)`, maxHeight: '74vh', width: 'auto' }}
                  className="object-contain"
                />
              </div>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element -- zoom penuh, dimensi asli
              <img
                src={current.src}
                alt={current.alt}
                className="max-h-[74vh] w-full bg-[var(--surface)] object-contain"
              />
            )}
            <figcaption className="flex items-baseline justify-between gap-4 border-t-2 border-[var(--surface-strong)] px-4 py-3">
              <span className="text-sm font-semibold">
                {current.caption ?? current.alt}
              </span>
              <span className="shrink-0 font-data text-xs text-[var(--ink-soft)]">
                {openIdx! + 1} / {images.length}
              </span>
            </figcaption>
          </motion.figure>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
