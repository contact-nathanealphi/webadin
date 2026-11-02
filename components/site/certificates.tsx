"use client";
// Galeri sertifikat: grid rasio seragam 4/3 (object-contain, latar pink muda),
// badge TERVERIFIKASI kuning, tilt halus saat hover, lightbox dengan navigasi.

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { EASE, VIEWPORT, fadeUp, staggerContainer } from "@/lib/motion";

export type CertificateData = {
  id: string;
  title: string;
  issuer: string;
  issueDate: Date | string;
  fileUrl: string | null;
  rotate?: number | null;
};

const IMAGE_RE = /\.(png|jpe?g|webp|gif)$/i;

const fmtDate = (d: Date | string) =>
  new Intl.DateTimeFormat("id-ID", { month: "short", year: "numeric" }).format(new Date(d));

export default function Certificates({ items }: { items: CertificateData[] }) {
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const reduce = useReducedMotion();

  const images = items.filter((c) => c.fileUrl && IMAGE_RE.test(c.fileUrl));

  const move = useCallback(
    (dir: 1 | -1) => {
      setOpenIdx((cur) => (cur === null ? cur : (cur + dir + images.length) % images.length));
    },
    [images.length],
  );

  // Navigasi keyboard saat lightbox terbuka
  useEffect(() => {
    if (openIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenIdx(null);
      if (e.key === "ArrowRight") move(1);
      if (e.key === "ArrowLeft") move(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openIdx, move]);

  return (
    <>
      <motion.ul
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={VIEWPORT}
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {items.map((c) => {
          const isImage = !!c.fileUrl && IMAGE_RE.test(c.fileUrl);
          return (
            <motion.li
              key={c.id}
              variants={fadeUp}
              className="card-hover group flex flex-col border-2 border-[var(--surface-strong)] bg-white"
            >
              {isImage ? (
                <button
                  onClick={() => {
                    const idx = images.findIndex((x) => x.id === c.id);
                    if (idx >= 0) setOpenIdx(idx);
                  }}
                  className="relative block aspect-[4/3] w-full overflow-hidden bg-[var(--surface)]"
                  aria-label={`Perbesar sertifikat: ${c.title}`}
                >
                  {/* Gambar sertifikat: jika rotate != 0, gunakan tinggi penuh + transform */}
                  {c.rotate ? (
                    <span className="absolute inset-0 flex items-center justify-center">
                      {/* eslint-disable-next-line @next/next/no-img-element -- rasio terkunci 4/3 + rotasi CSS */}
                      <img
                        src={c.fileUrl!}
                        alt={`Gambar sertifikat ${c.title}`}
                        loading="lazy"
                        style={{
                          transform: `rotate(${c.rotate}deg)`,
                          height: '100%',
                          width: 'auto',
                        }}
                        className="object-contain"
                      />
                    </span>
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element -- rasio terkunci 4/3 + object-contain
                    <img
                      src={c.fileUrl!}
                      alt={`Gambar sertifikat ${c.title}`}
                      loading="lazy"
                      className="h-full w-full object-contain p-1.5 transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                  )}
                  <span className="absolute left-2.5 top-2.5 bg-[var(--surface-strong)] px-1.5 py-0.5 font-data text-[9px] font-semibold uppercase tracking-[0.15em] text-[var(--accent-pressed)]">
                    Terverifikasi
                  </span>
                </button>
              ) : (
                <a
                  href={c.fileUrl ?? undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hatch-pink flex aspect-[4/3] items-center justify-center bg-[var(--surface)] font-data text-xs uppercase tracking-wide text-[var(--ink-soft)]"
                >
                  Buka dokumen
                </a>
              )}
              <div className="flex flex-1 items-baseline justify-between gap-3 px-4 py-3.5">
                <span>
                  <span className="block text-sm font-semibold leading-snug">{c.title}</span>
                  <span className="mt-0.5 block text-[13px] leading-snug text-[var(--ink-soft)]">{c.issuer}</span>
                </span>
                <span className="shrink-0 font-data text-[11px] text-[var(--ink-soft)]">{fmtDate(c.issueDate)}</span>
              </div>
            </motion.li>
          );
        })}
      </motion.ul>

      {/* Lightbox */}
      <AnimatePresence>
        {openIdx !== null && images[openIdx] && (
          <motion.div
            className="fixed inset-0 z-50 grid place-items-center bg-[var(--ink)]/80 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0.01 : 0.25 }}
            onClick={(e) => e.target === e.currentTarget && setOpenIdx(null)}
            role="dialog"
            aria-modal="true"
            aria-label={images[openIdx].title}
          >
            <button
              onClick={() => setOpenIdx(null)}
              aria-label="Tutup"
              className="absolute right-4 top-4 z-10 border-2 border-[var(--surface-strong)]/50 p-2 text-[var(--surface-strong)] hover:border-[var(--accent)] hover:text-white"
            >
              <X size={18} />
            </button>
            {images.length > 1 && (
              <>
                <button
                  onClick={() => move(-1)}
                  aria-label="Sertifikat sebelumnya"
                  className="absolute left-3 top-1/2 z-10 -translate-y-1/2 border-2 border-[var(--surface-strong)]/50 p-2 text-[var(--surface-strong)] hover:border-[var(--accent)] hover:text-white sm:left-6"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  onClick={() => move(1)}
                  aria-label="Sertifikat berikutnya"
                  className="absolute right-3 top-1/2 z-10 -translate-y-1/2 border-2 border-[var(--surface-strong)]/50 p-2 text-[var(--surface-strong)] hover:border-[var(--accent)] hover:text-white sm:right-6"
                >
                  <ChevronRight size={20} />
                </button>
              </>
            )}
            <motion.figure
              key={images[openIdx].id}
              initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.35, ease: EASE }}
              className="max-h-[92vh] w-full max-w-4xl border-2 border-[var(--surface-strong)] bg-white"
            >
              {images[openIdx].rotate ? (
                <div className="grid max-h-[74vh] place-items-center overflow-hidden bg-[var(--surface)]">
                  {/* eslint-disable-next-line @next/next/no-img-element -- zoom penuh + rotasi CSS */}
                  <img
                    src={images[openIdx].fileUrl!}
                    alt={`Sertifikat: ${images[openIdx].title}`}
                    style={{
                      transform: `rotate(${images[openIdx].rotate}deg)`,
                      maxHeight: '74vh',
                      width: 'auto',
                    }}
                    className="object-contain"
                  />
                </div>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element -- zoom penuh, dimensi asli
                <img
                  src={images[openIdx].fileUrl!}
                  alt={`Sertifikat: ${images[openIdx].title}`}
                  className="max-h-[74vh] w-full bg-[var(--surface)] object-contain"
                />
              )}
              <figcaption className="flex items-baseline justify-between gap-4 border-t-2 border-[var(--surface-strong)] px-4 py-3">
                <span className="text-sm font-semibold">{images[openIdx].title}</span>
                <span className="shrink-0 font-data text-xs text-[var(--ink-soft)]">
                  {openIdx + 1} / {images.length}
                </span>
              </figcaption>
            </motion.figure>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
