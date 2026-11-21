"use client";
// Galeri sertifikat: grid rasio seragam 4/3, animasi per kartu tanpa jeda,
// tanda siku CAD & tombol perbesar saat hover, fokus kembali saat lightbox ditutup.

import { useCallback, useRef, useState } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { Check, LayoutGrid, ListTree, ZoomIn } from "lucide-react";
import { EASE, VIEWPORT } from "@/lib/motion";
import Lightbox, { type LightboxImage } from "@/components/site/lightbox";
import { useLanguage } from "@/components/site/language-provider";

export type CertificateData = {
  id: string;
  title: string;
  issuer: string;
  issueDate: Date | string;
  fileUrl: string | null;
  rotate?: number | null;
};

const IMAGE_RE = /\.(png|jpe?g|webp|gif)(?:[?#].*)?$/i;

const fmtDate = (d: Date | string, lang: "id" | "en" = "id") =>
  new Intl.DateTimeFormat(lang === "en" ? "en-US" : "id-ID", {
    month: "short",
    year: "numeric",
  }).format(new Date(d));

function CertificateCard({
  cert: c,
  index: i,
  isImage,
  reduce,
  onOpenImage,
}: {
  cert: CertificateData;
  index: number;
  isImage: boolean;
  reduce: boolean;
  onOpenImage: (buttonEl: HTMLButtonElement) => void;
}) {
  const rxRaw = useMotionValue(0);
  const ryRaw = useMotionValue(0);
  const { lang, t, tDyn } = useLanguage();
  const gxRaw = useMotionValue(50);
  const gyRaw = useMotionValue(50);

  const rotateX = useSpring(rxRaw, { stiffness: 260, damping: 24 });
  const rotateY = useSpring(ryRaw, { stiffness: 260, damping: 24 });
  const sheenBg = useMotionTemplate`radial-gradient(240px circle at ${gxRaw}% ${gyRaw}%, rgba(255,255,255,0.42), rgba(229,72,127,0.08) 45%, transparent 72%)`;

  const onPointerMove = (e: React.PointerEvent<HTMLLIElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    ryRaw.set((px - 0.5) * 7);
    rxRaw.set((0.5 - py) * 7);
    gxRaw.set(px * 100);
    gyRaw.set(py * 100);
  };

  const onPointerLeave = () => {
    rxRaw.set(0);
    ryRaw.set(0);
    gxRaw.set(50);
    gyRaw.set(50);
  };

  return (
    <motion.li
      initial={reduce ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{ duration: 0.36, delay: Math.min(i % 3, 2) * 0.05, ease: EASE }}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      style={reduce ? undefined : { rotateX, rotateY, transformPerspective: 900 }}
      className="card-hover group relative flex flex-col border-2 border-[var(--surface-strong)] bg-white will-change-transform"
    >
      {/* Kilap (sheen) permukaan kartu fisik saat hover */}
      <motion.span
        aria-hidden
        style={{ background: sheenBg }}
        className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-200 group-hover:opacity-100 motion-reduce:hidden"
      />

      {/* Bingkai garis tipis internal & 4 tanda siku CAD yang merapat halus saat hover */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-1.5 z-10 border border-[var(--ink)]/10 transition-colors duration-200 group-hover:border-[var(--accent)]/35"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute left-1.5 top-1.5 z-20 h-2.5 w-2.5 border-l-2 border-t-2 border-[var(--accent)] opacity-45 transition-[opacity,transform] duration-200 group-hover:translate-x-[1.5px] group-hover:translate-y-[1.5px] group-hover:opacity-100 motion-reduce:transform-none motion-reduce:transition-none"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute right-1.5 top-1.5 z-20 h-2.5 w-2.5 border-r-2 border-t-2 border-[var(--accent)] opacity-45 transition-[opacity,transform] duration-200 group-hover:-translate-x-[1.5px] group-hover:translate-y-[1.5px] group-hover:opacity-100 motion-reduce:transform-none motion-reduce:transition-none"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-1.5 left-1.5 z-20 h-2.5 w-2.5 border-b-2 border-l-2 border-[var(--accent)] opacity-45 transition-[opacity,transform] duration-200 group-hover:-translate-y-[1.5px] group-hover:translate-x-[1.5px] group-hover:opacity-100 motion-reduce:transform-none motion-reduce:transition-none"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-1.5 right-1.5 z-20 h-2.5 w-2.5 border-b-2 border-r-2 border-[var(--accent)] opacity-45 transition-[opacity,transform] duration-200 group-hover:-translate-x-[1.5px] group-hover:-translate-y-[1.5px] group-hover:opacity-100 motion-reduce:transform-none motion-reduce:transition-none"
      />

      {isImage ? (
        <button
          onClick={(e) => onOpenImage(e.currentTarget)}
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
          <motion.span
            initial={reduce ? { scale: 1, opacity: 1, rotate: -2 } : { scale: 1.28, opacity: 0, rotate: -7 }}
            whileInView={{ scale: 1, opacity: 1, rotate: -2 }}
            viewport={VIEWPORT}
            transition={
              reduce
                ? { duration: 0 }
                : { type: "spring", stiffness: 320, damping: 20, delay: Math.min(i % 3, 2) * 0.05 + 0.14 }
            }
            className="absolute left-4 top-4 inline-flex items-center gap-1 border border-[var(--accent-pressed)]/60 bg-white/95 px-2 py-0.5 font-data text-[9px] font-bold uppercase tracking-[0.15em] text-[var(--accent-pressed)] shadow-sm outline outline-1 -outline-offset-[3px] outline-[var(--accent)]/35 transition-transform duration-200 group-hover:-translate-y-0.5 motion-reduce:transform-none motion-reduce:transition-none"
          >
            <Check size={10} strokeWidth={2.5} aria-hidden />
            <span>{t.certs.verified}</span>
          </motion.span>
          <span className="pointer-events-none absolute bottom-3 right-3 flex items-center gap-1 border border-[var(--surface-strong)] bg-white/95 px-2 py-0.5 font-data text-[10px] font-semibold uppercase tracking-wider text-[var(--ink)] opacity-0 shadow-sm transition-opacity duration-200 group-hover:opacity-100">
            <ZoomIn size={11} aria-hidden className="text-[var(--accent)]" />
            {t.certs.zoom}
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
          {t.certs.openDoc}
        </a>
      )}
      <div className="datum-dots flex flex-1 flex-col justify-between border-t border-[var(--ink)]/15 bg-[var(--paper)] px-4 py-3">
        <div className="mb-2 flex items-center justify-between border-b border-[var(--ink)]/10 pb-1.5 font-data text-[9px] uppercase tracking-[0.16em] text-[var(--ink-soft)]">
          <span>ARCH-{String(i + 1).padStart(2, "0")}</span>
          <span>{t.certs.officialDoc}</span>
        </div>
        <div className="flex items-start justify-between gap-3">
          <span>
            <span className="block text-sm font-semibold leading-snug text-[var(--ink)] transition-colors duration-200 group-hover:text-[var(--accent-pressed)]">
              {tDyn(c.title)}
            </span>
            <span className="mt-0.5 block text-[13px] leading-snug text-[var(--ink-soft)]">
              {tDyn(c.issuer)}
            </span>
          </span>
          <span className="shrink-0 border-l border-[var(--ink)]/12 pl-3 text-right">
            <span className="block font-data text-[8px] uppercase tracking-[0.18em] text-[var(--ink-soft)]/75">
              {t.certs.dateLabel}
            </span>
            <span className="block font-data text-[11px] font-semibold text-[var(--ink)]">
              {fmtDate(c.issueDate, lang)}
            </span>
          </span>
        </div>
      </div>
    </motion.li>
  );
}

export default function Certificates({ items }: { items: CertificateData[] }) {
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [yearFilter, setYearFilter] = useState<number | "all">("all");
  const [view, setView] = useState<"grid" | "timeline">("grid");
  const reduce = useReducedMotion();
  const { lang, t, tDyn } = useLanguage();
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const years = [...new Set(items.map((c) => new Date(c.issueDate).getFullYear()))].sort(
    (a, b) => b - a,
  );
  const visibleItems =
    yearFilter === "all"
      ? items
      : items.filter((c) => new Date(c.issueDate).getFullYear() === yearFilter);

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
      {/* S1: Filter tahun & toggle Grid <-> Timeline Elevasi */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter tahun sertifikat">
          <button
            type="button"
            aria-pressed={yearFilter === "all"}
            onClick={() => setYearFilter("all")}
            className={`border px-3 py-1 font-data text-[11px] font-semibold transition-colors ${
              yearFilter === "all"
                ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                : "border-[var(--surface-strong)] bg-white text-[var(--ink-soft)] hover:border-[var(--accent)] hover:text-[var(--ink)]"
            }`}
          >
            {t.certs.allYears} ({items.length})
          </button>
          {years.map((yr) => {
            const active = yearFilter === yr;
            const count = items.filter((c) => new Date(c.issueDate).getFullYear() === yr).length;
            return (
              <button
                key={yr}
                type="button"
                aria-pressed={active}
                onClick={() => setYearFilter(yr)}
                className={`border px-3 py-1 font-data text-[11px] font-semibold transition-colors ${
                  active
                    ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                    : "border-[var(--surface-strong)] bg-white text-[var(--ink-soft)] hover:border-[var(--accent)] hover:text-[var(--ink)]"
                }`}
              >
                {yr} ({count})
              </button>
            );
          })}
        </div>

        <div
          role="group"
          aria-label="Mode tampilan sertifikat"
          className="inline-flex border-2 border-[var(--surface-strong)] bg-white p-0.5 font-data text-[11px]"
        >
          <button
            type="button"
            aria-pressed={view === "grid"}
            onClick={() => setView("grid")}
            className={`inline-flex items-center gap-1.5 px-3 py-1 font-semibold transition-colors ${
              view === "grid"
                ? "bg-[var(--accent)] text-white"
                : "text-[var(--ink-soft)] hover:text-[var(--ink)]"
            }`}
          >
            <LayoutGrid size={13} aria-hidden />
            <span>{t.certs.viewGrid}</span>
          </button>
          <button
            type="button"
            aria-pressed={view === "timeline"}
            onClick={() => setView("timeline")}
            className={`inline-flex items-center gap-1.5 px-3 py-1 font-semibold transition-colors ${
              view === "timeline"
                ? "bg-[var(--accent)] text-white"
                : "text-[var(--ink-soft)] hover:text-[var(--ink)]"
            }`}
          >
            <ListTree size={13} aria-hidden />
            <span>{t.certs.viewTimeline}</span>
          </button>
        </div>
      </div>

      {view === "grid" ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((c, i) => (
            <CertificateCard
              key={c.id}
              cert={c}
              index={i}
              isImage={!!c.fileUrl && IMAGE_RE.test(c.fileUrl)}
              reduce={!!reduce}
              onOpenImage={(buttonEl) => {
                triggerRef.current = buttonEl;
                const idx = images.findIndex((x) => x.id === c.id);
                if (idx >= 0) setOpenIdx(idx);
              }}
            />
          ))}
        </ul>
      ) : (
        <ol className="relative ml-2 space-y-5 border-l-2 border-[var(--accent)]/40 pl-6 sm:pl-8">
          {visibleItems.map((c, i) => {
            const isImage = !!c.fileUrl && IMAGE_RE.test(c.fileUrl);
            return (
              <motion.li
                key={c.id}
                initial={reduce ? false : { opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={VIEWPORT}
                transition={{ duration: 0.32, delay: Math.min(i, 4) * 0.04, ease: EASE }}
                className="group relative flex flex-col border-2 border-[var(--surface-strong)] bg-white transition-colors hover:border-[var(--accent)] sm:flex-row"
              >
                {/* Marker elevasi belah ketupat di sumbu vertikal */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute -left-[33px] top-6 h-3.5 w-3.5 rotate-45 border-2 border-[var(--accent)] bg-white transition-colors group-hover:bg-[var(--accent)] sm:-left-[41px]"
                />
                {isImage ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      triggerRef.current = e.currentTarget;
                      const idx = images.findIndex((x) => x.id === c.id);
                      if (idx >= 0) setOpenIdx(idx);
                    }}
                    data-cursor="PERBESAR"
                    className="relative block aspect-[4/3] w-full shrink-0 overflow-hidden bg-[var(--surface)] sm:w-44"
                    aria-label={`${t.certs.zoom}: ${c.title}`}
                  >
                    {c.rotate ? (
                      <span className="absolute inset-0 flex items-center justify-center">
                        {/* eslint-disable-next-line @next/next/no-img-element -- rasio terkunci 4/3 + rotasi CSS */}
                        <img
                          src={c.fileUrl!}
                          alt={`Sertifikat ${c.title}`}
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
                        alt={`Sertifikat ${c.title}`}
                        loading="lazy"
                        className="h-full w-full object-contain p-1.5"
                      />
                    )}
                  </button>
                ) : (
                  <a
                    href={c.fileUrl ?? undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="BUKA"
                    className="hatch-pink flex aspect-[4/3] w-full shrink-0 items-center justify-center bg-[var(--surface)] font-data text-xs uppercase tracking-wide text-[var(--ink-soft)] sm:w-44"
                  >
                    {t.certs.openDoc}
                  </a>
                )}

                <div className="datum-dots flex flex-1 flex-col justify-between border-t border-[var(--ink)]/10 bg-[var(--paper)] px-4 py-3.5 sm:border-l sm:border-t-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-data text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--ink-soft)]">
                      ARCH-{String(i + 1).padStart(2, "0")} · {fmtDate(c.issueDate, lang)}
                    </span>
                    <span className="inline-flex items-center gap-1 border border-[var(--accent-pressed)]/50 bg-white px-2 py-0.5 font-data text-[9px] font-bold uppercase tracking-[0.14em] text-[var(--accent-pressed)]">
                      <Check size={10} strokeWidth={2.5} aria-hidden />
                      <span>{t.certs.verified}</span>
                    </span>
                  </div>
                  <div className="mt-2">
                    <p className="text-sm font-bold text-[var(--ink)] transition-colors group-hover:text-[var(--accent-pressed)]">
                      {tDyn(c.title)}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--ink-soft)]">{tDyn(c.issuer)}</p>
                  </div>
                </div>
              </motion.li>
            );
          })}
        </ol>
      )}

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
