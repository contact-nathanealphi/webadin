"use client";
// Galeri sertifikat: grid rasio seragam 4/3 (object-contain, latar pink muda),
// badge TERVERIFIKASI kuning, tilt halus saat hover, lightbox dengan navigasi.

import { useCallback, useState } from "react";
import { motion } from "framer-motion";
import { VIEWPORT, fadeUp, staggerContainer } from "@/lib/motion";
import Lightbox, { type LightboxImage } from "@/components/site/lightbox";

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

  const images = items.filter((c) => c.fileUrl && IMAGE_RE.test(c.fileUrl));

  // Siapkan data untuk Lightbox bersama
  const lightboxImages: LightboxImage[] = images.map((c) => ({
    src: c.fileUrl!,
    alt: `Sertifikat: ${c.title}`,
    caption: c.title,
    rotate: c.rotate,
  }));

  const closeLightbox = useCallback(() => setOpenIdx(null), []);
  const navigateLightbox = useCallback((idx: number) => setOpenIdx(idx), []);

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
