"use client";
// Keahlian gaya "bar pengukuran" gambar teknik: tick marks ala penggaris,
// terisi scaleX selaras dengan angka persen & jarum jangka sorong (vernier caliper) saat masuk viewport.

import { useEffect, useRef } from "react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type Variants,
} from "framer-motion";
import { Building2, Calculator, HardHat, Map, Ruler, Wrench, type LucideIcon } from "lucide-react";
import { EASE, VIEWPORT } from "@/lib/motion";

export type SkillData = { id: string; name: string; level: number; category: string | null };

// Tebakan ikon wajar dari nama kategori (data bisa diedit dari admin)
const CATEGORY_ICON: Array<[RegExp, LucideIcon]> = [
  [/struktur|beton|gempa|design/i, Building2],
  [/sig|pemetaan|gis|survey/i, Map],
  [/lapangan|proyek|konstruksi|pengawasan|mk/i, HardHat],
  [/hitung|rab|estimasi|kalkul/i, Calculator],
  [/gambar|cad|drafter|autocad|archicad/i, Ruler],
  [/software|aplikasi|komputer|otodesk/i, Wrench],
];

const container: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.36, ease: EASE } },
};

function iconFor(cat: string): LucideIcon {
  for (const [re, icon] of CATEGORY_ICON) if (re.test(cat)) return icon;
  return Ruler;
}

function tierFor(level: number): string {
  if (level >= 85) return "Mahir";
  if (level >= 75) return "Terampil";
  if (level >= 65) return "Menengah";
  return "Dasar";
}

function SkillRow({ skill: s, reduce }: { skill: SkillData; reduce: boolean }) {
  const ref = useRef<HTMLLIElement>(null);
  const inView = useInView(ref, { once: true, amount: "some" });
  const mv = useMotionValue(reduce ? s.level : 0);
  const pctText = useTransform(mv, (v) => `${Math.round(v)}%`);
  const scaleX = useTransform(mv, (v) => v / 100);
  const needleLeft = useTransform(mv, (v) => `${v}%`);

  useEffect(() => {
    if (reduce) {
      mv.set(s.level);
      return;
    }
    if (!inView) return;
    const controls = animate(mv, s.level, { duration: 0.9, ease: EASE });
    return () => controls.stop();
  }, [inView, mv, s.level, reduce]);

  return (
    <motion.li ref={ref} variants={item} className="group/skill">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[15px] font-medium text-[var(--ink)] transition-colors duration-200 group-hover/skill:text-[var(--accent-pressed)]">
          {s.name}
        </span>
        <span className="flex shrink-0 items-center gap-2">
          <span className="bg-[var(--surface)] px-1.5 py-0.5 font-data text-[10px] uppercase tracking-wider text-[var(--accent-pressed)]">
            {tierFor(s.level)}
          </span>
          <motion.span className="w-9 text-right font-data text-xs text-[var(--ink-soft)]">
            {pctText}
          </motion.span>
        </span>
      </div>
      {/* Bar pengukuran + jarum caliper vernier yang meluncur selaras dengan angka */}
      <div className="relative mt-2.5 h-2.5 min-h-[6px] w-full border border-[var(--surface-strong)] bg-[var(--surface)]">
        <div className="relative h-full w-full overflow-hidden">
          <motion.div
            style={{ scaleX }}
            className="h-full w-full origin-left bg-[var(--accent)] transition-colors duration-200 group-hover/skill:bg-[var(--accent-pressed)]"
          />
          {/* Tick marks overlay */}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 z-20"
            style={{
              backgroundImage:
                "repeating-linear-gradient(90deg, transparent 0, transparent calc(25% - 1px), rgba(255,255,255,0.55) calc(25% - 1px), rgba(255,255,255,0.55) 25%)",
            }}
          />
        </div>
        <motion.span
          aria-hidden
          style={{ left: needleLeft }}
          className="pointer-events-none absolute -top-1.5 z-30 flex -translate-x-1/2 flex-col items-center"
        >
          <span className="h-0 w-0 border-x-[3.5px] border-t-[4.5px] border-x-transparent border-t-[var(--accent)]" />
          <span className="h-3.5 w-[1.5px] bg-[var(--ink)]/80" />
        </motion.span>
      </div>
    </motion.li>
  );
}

export default function Skills({ items }: { items: SkillData[] }) {
  const reduce = useReducedMotion();

  const grouped = items.reduce<Record<string, SkillData[]>>((acc, s) => {
    const key = s.category ?? "Lainnya";
    (acc[key] ??= []).push(s);
    return acc;
  }, {});

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {Object.entries(grouped).map(([cat, skills]) => {
        const Icon = iconFor(cat);
        return (
          <motion.section
            key={cat}
            variants={container}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT}
            className="card-hover border-2 border-[var(--surface-strong)] bg-white hover:border-[var(--accent)]/60"
          >
            {/* Header ala tabel gambar: garis tebal + label mono + ikon */}
            <header className="flex items-center justify-between gap-3 border-b-2 border-[var(--ink)] px-4 py-2.5">
              <span className="font-data text-xs font-bold uppercase tracking-[0.15em] text-[var(--ink)]">
                {cat}
              </span>
              <Icon size={16} className="text-[var(--accent)]" aria-hidden />
            </header>
            <ul className="space-y-4 px-4 py-4">
              {skills.map((s) => (
                <SkillRow key={s.id} skill={s} reduce={!!reduce} />
              ))}
            </ul>
          </motion.section>
        );
      })}
    </div>
  );
}
