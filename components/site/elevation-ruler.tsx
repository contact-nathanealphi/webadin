"use client";
// Penggaris elevasi vertikal ala gambar kerja DED (tampil responsif di semua ukuran layar):
// menunjukkan elevasi (+00.0m s.d. +36.0m), progres scroll, dan lompatan cepat antar lembar.

import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { useLanguage } from "@/components/site/language-provider";

type Stop = {
  id: string;
  code: string;
  label: string;
};

export default function ElevationRuler({ hasTestimonials = false }: { hasTestimonials?: boolean }) {
  const reduce = useReducedMotion();
  const [activeId, setActiveId] = useState("");
  const [onDark, setOnDark] = useState(true);
  const { t } = useLanguage();

  const stops = useMemo<Stop[]>(
    () => [
      { id: "", code: "00", label: t.ruler.intro },
      { id: "proyek", code: "01", label: t.ruler.projects },
      { id: "keahlian", code: "02", label: t.ruler.skills },
      ...(hasTestimonials ? [{ id: "testimoni", code: "03", label: t.ruler.testimonials }] : []),
      { id: "sertifikat", code: hasTestimonials ? "04" : "03", label: t.ruler.certs },
      { id: "kontak", code: hasTestimonials ? "05" : "04", label: t.ruler.contact },
    ],
    [hasTestimonials, t.ruler],
  );

  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 });
  const elevText = useTransform(smooth, (v) => `+${(v * 36).toFixed(1).padStart(4, "0")}m`);
  const markerPos = useTransform(smooth, (v) => `${Math.min(100, Math.max(0, v * 100))}%`);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const heroH = window.innerHeight || 900;
      setOnDark(window.scrollY < heroH * 0.7);

      const sections = stops
        .filter((s) => s.id)
        .map((s) => ({ id: s.id, el: document.getElementById(s.id) }))
        .filter((x): x is { id: string; el: HTMLElement } => x.el !== null);

      if (sections.length === 0) return;

      const nearBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 48;
      if (nearBottom) {
        setActiveId(sections[sections.length - 1].id);
        return;
      }

      if (sections[0].el.getBoundingClientRect().top > window.innerHeight * 0.45) {
        setActiveId("");
        return;
      }

      let current = sections[0].id;
      for (const s of sections) {
        if (s.el.getBoundingClientRect().top <= 200) {
          current = s.id;
        }
      }
      setActiveId(current);
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [stops]);

  function jumpTo(id: string) {
    const behavior: ScrollBehavior = reduce ? "auto" : "smooth";
    if (!id) {
      window.scrollTo({ top: 0, behavior });
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior });
  }

  const surfaceClass = onDark
    ? "border-[var(--accent)]/35 bg-[var(--ink)]/85 text-white shadow-[0_4px_20px_rgba(0,0,0,0.35)]"
    : "border-[var(--accent)]/30 bg-white/95 text-[var(--ink)] shadow-[0_4px_16px_rgba(42,15,31,0.12)]";

  return (
    <aside
      aria-label="Navigasi elevasi halaman"
      className={`fixed right-0 top-1/2 z-40 flex -translate-y-1/2 flex-col items-end gap-1.5 border-y border-l px-1 py-2 font-data backdrop-blur-md transition-colors duration-300 sm:right-2 sm:gap-2 sm:border sm:px-1.5 sm:py-2.5 xl:right-3 xl:gap-2.5 xl:px-2 xl:py-2.5 ${surfaceClass}`}
    >
      <div className="flex flex-col items-end">
        <span
          className={`text-[8px] uppercase tracking-[0.18em] sm:text-[9px] ${
            onDark ? "text-white/55" : "text-[var(--ink-soft)]"
          }`}
        >
          ELV
        </span>
        <motion.span className="text-[9px] font-semibold tracking-wider text-[var(--accent)] sm:text-[10px] xl:text-[11px]">
          {elevText}
        </motion.span>
      </div>

      <div className="relative flex items-stretch gap-1.5 sm:gap-2">
        <div className="flex h-32 flex-col justify-between py-0.5 sm:h-40 xl:h-44">
          {stops.map((s) => {
            const active = activeId === s.id;
            return (
              <button
                key={s.code}
                type="button"
                data-cursor="LOMPAT"
                onClick={() => jumpTo(s.id)}
                aria-label={`Lompat ke ${s.label}`}
                aria-current={active ? "location" : undefined}
                className="group relative flex items-center justify-end gap-1.5 py-0.5 text-right"
              >
                <span
                  className={`pointer-events-none absolute right-full top-1/2 mr-2.5 hidden -translate-y-1/2 whitespace-nowrap border px-1.5 py-0.5 text-[9px] uppercase tracking-wider opacity-0 transition-opacity duration-150 group-hover:opacity-100 sm:block ${
                    onDark
                      ? "border-white/15 bg-[var(--ink)] text-white"
                      : "border-[var(--surface-strong)] bg-white text-[var(--ink)] shadow-sm"
                  }`}
                >
                  SH-{s.code} {s.label}
                </span>
                <span
                  className={`text-[9px] tracking-wider transition-colors sm:text-[10px] ${
                    active
                      ? "font-bold text-[var(--accent)]"
                      : onDark
                        ? "text-white/55 group-hover:text-white"
                        : "text-[var(--ink-soft)] group-hover:text-[var(--ink)]"
                  }`}
                >
                  {s.code}
                </span>
              </button>
            );
          })}
        </div>

        <div
          aria-hidden
          className={`relative h-32 w-2 border-r sm:h-40 xl:h-44 ${
            onDark ? "border-white/25" : "border-[var(--ink-soft)]/35"
          }`}
        >
          <div
            className="absolute inset-0 opacity-40"
            style={{
              backgroundImage: `repeating-linear-gradient(to bottom, ${
                onDark ? "rgba(255,255,255,0.45)" : "rgba(42,15,31,0.35)"
              } 0, ${
                onDark ? "rgba(255,255,255,0.45)" : "rgba(42,15,31,0.35)"
              } 1px, transparent 1px, transparent 11px)`,
            }}
          />
          <motion.span
            style={{ scaleY: smooth }}
            className="absolute right-0 top-0 h-full w-[2px] origin-top bg-[var(--accent)]"
          />
          <motion.span
            style={{ top: markerPos }}
            className="absolute -right-[3px] h-2 w-2 -translate-y-1/2 rotate-45 border border-[var(--accent)] bg-[var(--surface-strong)] shadow-[0_0_6px_rgba(229,72,127,0.45)]"
          />
        </div>
      </div>
    </aside>
  );
}
