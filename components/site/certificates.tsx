"use client";
// Galeri sertifikat: grid rasio seragam 4/3, animasi per kartu tanpa jeda,
// tanda siku CAD & tombol perbesar saat hover, fokus kembali saat lightbox ditutup.

import { useCallback, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ZoomIn } from "lucide-react";
import { EASE, VIEWPORT } from "@/lib/motion";
import Lightbox, { type LightboxImage } from "@/components/site/lightbox";

export type CertificateData = {
  id: string;
  title: string;
  issuer: string;
  issueDate: Date | string;
  fileUrl: string | null;
  rotate?: number | null;
};

const IMAGE_RE = /\.(png|jpe?g|webp|gif)(?:[?#].*)?$/i;

const fmtDate = (d: Date | string) =>
  new Intl.DateTimeFormat("id-ID", { month: "short", year: "numeric" }).format(new Date(d));

export default function Certificates({ items }: { items: CertificateData[] }) {
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const reduce = useReducedMotion();
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const images = items.filter((c) => c.fileUrl && IMAGE_RE.test(c.fileUrl));

  const lightboxImages: LightboxImage[] = images.map((c) => ({
    src: c.fileUrl!,
    alt: `Sertifikat: ${c.title}`,
    caption: c.title,
    rotate: c.rotate,
  }));

  const closeLightbox = useCallback(() => {
    setOpenIdx(null);
    triggerRef.current?.focus();
  }, []);
  const navigateLightbox = useCallback((idx: number) => setOpenIdx(idx), []);

  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((c, i) => {
          const isImage = !!c.fileUrl && IMAGE_RE.test(c.fileUrl);
          return (
            <motion.li
              key={c.id}
              initial={reduce ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT}
              transition={{ duration: 0.36, delay: Math.min(i % 3, 2) * 0.05, ease: EASE }}
              className="card-hover group relative flex flex-col border-2 border-[var(--surface-strong)] bg-white"
            >
              {/* Tanda siku CAD saat hover */}
              <span
                aria-hidden
                className="pointer-events-none absolute bottom-1.5 right-1.5 z-10 h-3 w-3 scale-75 border-b-2 border-r-2 border-[var(--accent)] opacity-0 transition-[opacity,transform] duration-200 group-hover:scale-100 group-hover:opacity-100"
              />

              {isImage ? (
                <button
                  onClick={(e) => {
                    triggerRef.current = e.currentTarget;
                    const idx = images.findIndex((x) => x.id === c.id);
                    if (idx >= 0) setOpenIdx(idx);
                  }}
                  data-cursor="PERBESAR"
                  className="relative block aspect-[4/3] w-full overflow-hidden bg-[var(--surface)]"
                  aria-label={`Perbesar sertifikat: ${c.title}`}
                >
                  {/* Gambar sertifikat: rotasi dibungkus span agar hover zoom bekerja untuk semua orientasi */}
                  {c.rotate ? (
                    <span className="absolute inset-0 flex items-center justify-center transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100">
                      {/* eslint-disable-next-line @next/next/no-img-element -- rasio terkunci 4/3 + rotasi CSS */}
                      <img
                        src={c.fileUrl!}
                        alt={`Gambar sertifikat ${c.title}`}
                        loading="lazy"
                        style={{
                          transform: `rotate(${c.rotate}deg)`,
                          height: "100%",
                          width: "auto",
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
                  <span className="pointer-events-none absolute bottom-2 right-2 flex items-center gap-1 border border-[var(--surface-strong)] bg-white/95 px-2 py-0.5 font-data text-[10px] font-semibold uppercase tracking-wider text-[var(--ink)] opacity-0 shadow-sm transition-opacity duration-200 group-hover:opacity-100">
                    <ZoomIn size={11} aria-hidden className="text-[var(--accent)]" />
                    Perbesar
                  </span>
                </button>
              ) : (
                <a
                  href={c.fileUrl ?? undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="BUKA"
                  className="hatch-pink flex aspect-[4/3] items-center justify-center bg-[var(--surface)] font-data text-xs uppercase tracking-wide text-[var(--ink-soft)]"
                >
                  Buka dokumen
                </a>
              )}
              <div className="flex flex-1 items-baseline justify-between gap-3 px-4 py-3.5">
                <span>
                  <span className="block text-sm font-semibold leading-snug text-[var(--ink)] transition-colors duration-200 group-hover:text-[var(--accent-pressed)]">
                    {c.title}
                  </span>
                  <span className="mt-0.5 block text-[13px] leading-snug text-[var(--ink-soft)]">{c.issuer}</span>
                </span>
                <span className="shrink-0 font-data text-[11px] text-[var(--ink-soft)]">{fmtDate(c.issueDate)}</span>
              </div>
            </motion.li>
          );
        })}
      </ul>

      {/* Lightbox bersama */}
      <Lightbox
        images={lightboxImages}
        openIdx={openIdx}
        onClose={closeLightbox}
        onNavigate={navigateLightbox}
      />
    </>
  );
}
