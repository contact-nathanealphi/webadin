"use client";
// Lightbox gambar bersama: dipakai oleh Sertifikat dan Proyek.
// Fitur: zoom toggle 1x <-> 1.75x, slide terarah, swipe sentuh horizontal,
// navigasi keyboard (Esc, <-, ->), dan preservasi scroll-lock body.

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "framer-motion";
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react";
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
  const [dir, setDir] = useState<1 | -1>(1);
  // Keyed zoom state: otomatis kembali 1x setiap kali src gambar berubah tanpa setState di effect
  const [zoomState, setZoomState] = useState<{ src: string; active: boolean }>({
    src: "",
    active: false,
  });

  const current = openIdx !== null ? images[openIdx] : null;
  const zoomed = current ? zoomState.src === current.src && zoomState.active : false;

  const toggleZoom = useCallback(() => {
    if (!current) return;
    setZoomState((prev) => ({
      src: current.src,
      active: prev.src === current.src ? !prev.active : true,
    }));
  }, [current]);

  const move = useCallback(
    (step: 1 | -1) => {
      if (openIdx === null || images.length === 0) return;
      setDir(step);
      setZoomState({ src: "", active: false });
      onNavigate((openIdx + step + images.length) % images.length);
    },
    [openIdx, images.length, onNavigate],
  );

  // Simpan & pulihkan overflow body (aman saat Lightbox dibuka dari dalam ProjectModal)
  useEffect(() => {
    if (openIdx === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [openIdx]);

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

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (zoomed || images.length <= 1) return;
    if (info.offset.x < -60) move(1);
    else if (info.offset.x > 60) move(-1);
  };

  return (
    <AnimatePresence>
      {current && (
        <motion.div
          className="fixed inset-0 z-[60] grid place-items-center bg-[var(--ink)]/85 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0.01 : 0.22 }}
          onClick={(e) => e.target === e.currentTarget && onClose()}
          role="dialog"
          aria-modal="true"
          aria-label={current.alt}
        >
          {/* Kontrol atas: Zoom toggle + Tutup */}
          <div className="absolute right-4 top-4 z-10 flex items-center gap-2">
            <button
              type="button"
              onClick={toggleZoom}
              aria-label={zoomed ? "Perkecil gambar" : "Perbesar gambar"}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center border-2 border-[var(--surface-strong)]/50 bg-[var(--ink)]/60 p-2 text-[var(--surface-strong)] transition-colors hover:border-[var(--accent)] hover:text-white"
            >
              {zoomed ? <ZoomOut size={18} /> : <ZoomIn size={18} />}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center border-2 border-[var(--surface-strong)]/50 bg-[var(--ink)]/60 p-2 text-[var(--surface-strong)] transition-colors hover:border-[var(--accent)] hover:text-white"
            >
              <X size={18} />
            </button>
          </div>

          {/* Navigasi panah */}
          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => move(-1)}
                aria-label="Gambar sebelumnya"
                className="absolute left-3 top-1/2 z-10 min-h-[44px] min-w-[44px] -translate-y-1/2 border-2 border-[var(--surface-strong)]/50 bg-[var(--ink)]/60 p-2 text-[var(--surface-strong)] transition-colors hover:border-[var(--accent)] hover:text-white sm:left-6"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                type="button"
                onClick={() => move(1)}
                aria-label="Gambar berikutnya"
                className="absolute right-3 top-1/2 z-10 min-h-[44px] min-w-[44px] -translate-y-1/2 border-2 border-[var(--surface-strong)]/50 bg-[var(--ink)]/60 p-2 text-[var(--surface-strong)] transition-colors hover:border-[var(--accent)] hover:text-white sm:right-6"
              >
                <ChevronRight size={20} />
              </button>
            </>
          )}

          {/* Gambar dengan transisi arah + zoom + swipe sentuh */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.figure
              key={current.src}
              initial={reduce ? { opacity: 0 } : { opacity: 0, x: dir * 28 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, x: -dir * 20 }}
              transition={{ duration: reduce ? 0.01 : 0.28, ease: EASE }}
              drag={!zoomed && images.length > 1 ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.18}
              onDragEnd={handleDragEnd}
              className="max-h-[92vh] w-full max-w-4xl border-2 border-[var(--surface-strong)] bg-white"
            >
              <div
                onClick={toggleZoom}
                className={`overflow-auto bg-[var(--surface)] ${
                  zoomed ? "cursor-zoom-out" : "cursor-zoom-in"
                }`}
              >
                <motion.div
                  animate={{ scale: zoomed ? 1.75 : 1 }}
                  transition={{ duration: reduce ? 0.01 : 0.28, ease: EASE }}
                  className="origin-center"
                >
                  {current.rotate ? (
                    <div className="grid max-h-[74vh] place-items-center overflow-hidden bg-[var(--surface)]">
                      {/* eslint-disable-next-line @next/next/no-img-element -- zoom penuh + rotasi CSS */}
                      <img
                        src={current.src}
                        alt={current.alt}
                        style={{
                          transform: `rotate(${current.rotate}deg)`,
                          maxHeight: "74vh",
                          width: "auto",
                        }}
                        className="object-contain select-none"
                        draggable={false}
                      />
                    </div>
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element -- zoom penuh, dimensi asli
                    <img
                      src={current.src}
                      alt={current.alt}
                      className="max-h-[74vh] w-full bg-[var(--surface)] object-contain select-none"
                      draggable={false}
                    />
                  )}
                </motion.div>
              </div>
              <figcaption className="flex flex-wrap items-baseline justify-between gap-4 border-t-2 border-[var(--surface-strong)] px-4 py-3">
                <span className="text-sm font-semibold text-[var(--ink)]">
                  {current.caption ?? current.alt}
                </span>
                <span className="flex shrink-0 items-center gap-3 font-data text-xs text-[var(--ink-soft)]">
                  <span className="hidden sm:inline">← → navigasi · Esc tutup</span>
                  <span>
                    {openIdx! + 1} / {images.length}
                  </span>
                </span>
              </figcaption>
            </motion.figure>
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
