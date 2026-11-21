"use client";
// Judul section bernomor + garis dimensi ala gambar kerja yang tergambar masuk viewport,
// lengkap dengan efek decode singkat ala plotter CAD untuk nomor & catatan section.

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { EASE, VIEWPORT, drawLineX, drawTickY } from "@/lib/motion";
import { useLanguage } from "@/components/site/language-provider";

const GLYPHS = "0123456789ABCDEF/+";

function CadDecodeText({
  text,
  reduce,
}: {
  text: string;
  reduce: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: "some" });
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    if (reduce || !inView) return;
    let raf = 0;
    const start = performance.now();
    const duration = 420;

    const step = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      if (p >= 1) {
        setDisplay(text);
        return;
      }
      const locked = Math.floor(p * text.length);
      let next = "";
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (i < locked || ch === " ") {
          next += ch;
        } else {
          const idx = Math.floor((now / 28 + i * 7) % GLYPHS.length);
          next += GLYPHS[idx];
        }
      }
      setDisplay(next);
      raf = window.requestAnimationFrame(step);
    };

    raf = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(raf);
  }, [inView, reduce, text]);

  return <span ref={ref}>{reduce ? text : display}</span>;
}

export type SectionKey = "proyek" | "keahlian" | "testimoni" | "sertifikat" | "kontak";

export default function SectionHeading({
  num,
  title,
  note,
  sectionKey,
  noteCount,
  dark = false,
}: {
  num: string;
  title: string;
  note?: string;
  sectionKey?: SectionKey;
  noteCount?: number;
  dark?: boolean;
}) {
  const reduce = useReducedMotion();
  const { t } = useLanguage();
  const lineColor = dark ? "var(--surface-strong)" : "var(--ink)";

  const resolvedTitle = sectionKey ? t.sections[sectionKey] : title;
  let resolvedNote = note;
  if (sectionKey === "proyek" && noteCount) {
    resolvedNote = `${noteCount} ${t.sections.caseStudies}`;
  } else if (sectionKey === "keahlian" && note) {
    resolvedNote = t.sections.proficiency;
  } else if (sectionKey === "sertifikat" && noteCount) {
    resolvedNote = `${noteCount} ${t.sections.verifiedDocs}`;
  } else if (sectionKey === "kontak" && note) {
    resolvedNote = t.sections.fastResponse;
  }

  return (
    <motion.div
      initial={reduce ? false : "hidden"}
      whileInView="visible"
      viewport={VIEWPORT}
    >
      <motion.div
        variants={{
          hidden: { opacity: 0, y: 10 },
          visible: { opacity: 1, y: 0, transition: { duration: 0.36, ease: EASE } },
        }}
        className="flex items-baseline justify-between gap-6"
      >
        <h2
          className={`font-display text-2xl font-bold md:text-3xl ${
            dark ? "text-white" : "text-[var(--ink)]"
          }`}
        >
          <span className="mr-3 font-data text-sm font-medium text-[var(--accent)]">
            <CadDecodeText text={num} reduce={!!reduce} />
          </span>
          {resolvedTitle}
        </h2>
        {resolvedNote && (
          <span
            className={`font-data text-xs ${
              dark ? "text-[var(--surface-strong)]/70" : "text-[var(--ink-soft)]"
            }`}
          >
            <CadDecodeText key={resolvedNote} text={resolvedNote} reduce={!!reduce} />
          </span>
        )}
      </motion.div>

      {/* Garis dimensi CAD: garis utama + segmen leader aksen + tanda siku ujung */}
      <div className="relative mt-2.5 h-[10px]">
        <motion.span
          variants={drawLineX}
          className="absolute inset-x-0 top-0 h-[2px] origin-left"
          style={{ background: lineColor }}
        />
        <motion.span
          variants={drawLineX}
          className="absolute left-0 top-0 h-[2px] w-10 origin-left bg-[var(--accent)]"
        />
        <motion.span
          variants={drawTickY}
          className="absolute left-0 top-0 h-[10px] w-[2px] origin-top"
          style={{ background: lineColor }}
        />
        <motion.span
          variants={drawTickY}
          className="absolute right-0 top-0 h-[10px] w-[2px] origin-top"
          style={{ background: lineColor }}
        />
      </div>
    </motion.div>
  );
}
