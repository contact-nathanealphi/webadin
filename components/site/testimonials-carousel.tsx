"use client";
// Carousel testimoni interaktif: geser/drag horizontal, tombol Prev/Next,
// autoplay pelan yang berhenti saat hover/fokus, dan bingkai foto CAD.

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "framer-motion";
import { ArrowLeft, ArrowRight, Quote } from "lucide-react";
import { EASE } from "@/lib/motion";
import { useLanguage } from "@/components/site/language-provider";

export type TestimonialItem = {
  id: string;
  quote: string;
  authorName: string;
  authorRole: string;
  authorInstitution: string;
  authorPhotoUrl: string | null;
};

export default function TestimonialsCarousel({ items }: { items: TestimonialItem[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const { t, tDyn } = useLanguage();

  const total = items.length;
  const safeIndex = total > 0 ? index % total : 0;
  const current = items[safeIndex];

  const step = useCallback(
    (dir: 1 | -1) => {
      if (total <= 1) return;
      setIndex((prev) => (prev + dir + total) % total);
    },
    [total],
  );

  useEffect(() => {
    if (reduce || paused || total <= 1) return;
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % total);
    }, 6000);
    return () => window.clearInterval(id);
  }, [paused, reduce, total]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x < -50 || info.velocity.x < -300) {
      step(1);
    } else if (info.offset.x > 50 || info.velocity.x > 300) {
      step(-1);
    }
  };

  if (!current) return null;

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className="datum-dots relative border-2 border-[var(--surface-strong)] bg-white p-6 sm:p-8"
    >
      {/* Tanda siku CAD */}
      <span aria-hidden className="pointer-events-none absolute left-1.5 top-1.5 h-3 w-3 border-l-2 border-t-2 border-[var(--accent)]/60" />
      <span aria-hidden className="pointer-events-none absolute right-1.5 top-1.5 h-3 w-3 border-r-2 border-t-2 border-[var(--accent)]/60" />
      <span aria-hidden className="pointer-events-none absolute bottom-1.5 left-1.5 h-3 w-3 border-b-2 border-l-2 border-[var(--accent)]/60" />
      <span aria-hidden className="pointer-events-none absolute bottom-1.5 right-1.5 h-3 w-3 border-b-2 border-r-2 border-[var(--accent)]/60" />

      <div className="mb-4 flex items-center justify-between border-b border-[var(--ink)]/10 pb-3">
        <span className="inline-flex items-center gap-2 font-data text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--accent-pressed)]">
          <Quote size={13} aria-hidden />
          <span>REC // {String(safeIndex + 1).padStart(2, "0")}</span>
        </span>
        {total > 1 && (
          <span className="font-data text-[10px] tracking-[0.16em] text-[var(--ink-soft)]">
            {String(safeIndex + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </span>
        )}
      </div>

      <AnimatePresence mode="wait">
        <motion.figure
          key={current.id}
          initial={reduce ? false : { opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, x: -18 }}
          transition={{ duration: reduce ? 0 : 0.3, ease: EASE }}
          drag={total > 1 && !reduce ? "x" : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.2}
          onDragEnd={handleDragEnd}
          className={total > 1 ? "cursor-grab active:cursor-grabbing" : undefined}
        >
          <blockquote className="text-base leading-relaxed text-[var(--ink)] sm:text-lg">
            “{tDyn(current.quote)}”
          </blockquote>
          <figcaption className="mt-6 flex items-center gap-3.5">
            {current.authorPhotoUrl && (
              <span className="relative inline-flex shrink-0 border-2 border-[var(--accent)] p-0.5">
                <Image
                  src={current.authorPhotoUrl}
                  alt={current.authorName}
                  width={44}
                  height={44}
                  unoptimized={/^https?:\/\//i.test(current.authorPhotoUrl)}
                  className="h-11 w-11 object-cover"
                />
              </span>
            )}
            <span className="text-sm">
              <span className="block font-bold text-[var(--ink)]">{current.authorName}</span>
              <span className="text-[var(--ink-soft)]">
                {tDyn(current.authorRole)} — {tDyn(current.authorInstitution)}
              </span>
            </span>
          </figcaption>
        </motion.figure>
      </AnimatePresence>

      {total > 1 && (
        <div className="mt-6 flex items-center justify-between border-t border-[var(--ink)]/10 pt-4">
          <div className="flex items-center gap-1.5" aria-hidden>
            {items.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                tabIndex={-1}
                onClick={() => setIndex(idx)}
                className={`h-1.5 transition-all duration-200 ${
                  idx === safeIndex ? "w-6 bg-[var(--accent)]" : "w-2 bg-[var(--surface-strong)]"
                }`}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label={t.testimonials.prev}
              className="flex h-9 w-9 items-center justify-center border border-[var(--surface-strong)] bg-white text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <ArrowLeft size={15} aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label={t.testimonials.next}
              className="flex h-9 w-9 items-center justify-center border border-[var(--surface-strong)] bg-white text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <ArrowRight size={15} aria-hidden />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
